import type {Metadata, Viewport} from 'next';
import {headers} from 'next/headers';
import {notFound} from 'next/navigation';
import {Analytics} from '@vercel/analytics/next';

import {SiteFooter} from '@/components/site-footer';
import {SiteHeader} from '@/components/site-header';
import {getSiteContent, isLocale} from '@/content';
import type {Locale} from '@/content/types';
import {LocaleProvider} from '@/i18n/navigation';
import {routing} from '@/i18n/routing';
import {getSiteUrl, SITE_DESCRIPTION, SITE_NAME, siteDescription} from '@/lib/site';
import {guestAccessEnabled} from '@/lib/guest-access.server';
import {trialDemoEnabled} from '@/lib/trial-demo-access';
import {pilotHost, texasEnabled} from '@/lib/texas-pilot-access';
import {isPublic1751Production} from '@/lib/current-js-1751-public-production';
import {isControlledCurrentJsPreview} from '@/lib/controlled-current-js-preview';
import {productionSearchIndexingEnabled} from '@/lib/search-indexing';

import 'katex/dist/katex.min.css';
import '../globals.css';

// Pages without their own title (such as lesson routes) inherit this default,
// so it follows the route locale instead of showing English on /es (#75).
export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const appLocale: Locale = isLocale(locale) ? locale : 'en';
  return {
    metadataBase: getSiteUrl(),
    title: {
      default: `${SITE_NAME} · ${getSiteContent(appLocale).shared.siteTagline}`,
      template: `%s · ${SITE_NAME}`
    },
    description: siteDescription(appLocale),
    applicationName: SITE_NAME,
    category: 'education',
    creator: SITE_NAME,
    publisher: SITE_NAME,
    robots: searchRobotsMetadata()
  };
}

// Production opens indexing; X-Robots-Tag (next.config) still forces noindex on
// every host except www.helpmath.ai, and previews stay noindex.
function searchRobotsMetadata() {
  const indexable = productionSearchIndexingEnabled() || !isControlledCurrentJsPreview();
  return {index: indexable, follow: indexable};
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: '#1768d4'
};

export function generateStaticParams() {
  return [{locale: 'en'}, {locale: 'es'}];
}

export default async function LocaleLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}>) {
  const {locale} = await params;
  if (!routing.locales.some((candidate) => candidate === locale)) notFound();
  const appLocale = locale as Locale;
  // Reading request headers also prevents prerendering a stale nonce.
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const localTexas = process.env.HELP_MATH_TEXAS_PILOT === '1'
    && texasEnabled(process.env, pilotHost(await headers()));
  let contentSlot = children;
  // Use the existing public-site profile. Never enable local authentication on a hosted build.
  const publicDemo = isPublic1751Production() && process.env.LRS_ENABLED !== 'true'
    && process.env.CLERK_LOCAL_AUTH_ENABLED !== 'true';
  if (publicDemo || (process.env.NODE_ENV === 'development' && process.env.HELP_MATH_TRIAL_DEMO === '1'
    && trialDemoEnabled(process.env, (await headers()).get('host')))) {
    const {TrialDemoProvider} = await import('@/components/auth/trial-demo-provider');
    contentSlot = <TrialDemoProvider guestEnabled={guestAccessEnabled()} locale={appLocale} sampleOnly={publicDemo}>{children}</TrialDemoProvider>;
  }
  const content = getSiteContent(appLocale).shared;
  const organizationData = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: SITE_NAME,
    url: getSiteUrl().toString(),
    description: SITE_DESCRIPTION,
    availableLanguage: ['English', 'Spanish']
  }).replaceAll('<', '\\u003c');

  let body = <LocaleProvider locale={appLocale}>
    <a className="skip-link" href="#main-content">
      {content.skipToContent}
    </a>
    <SiteHeader content={content} locale={appLocale} />
    {contentSlot}
    <SiteFooter content={content} locale={appLocale} />
  </LocaleProvider>;
  // Keep the local-only Clerk client dependencies out of production layouts.
  // The provider still checks the full local configuration before mounting.
  if (process.env.NODE_ENV !== 'production') {
    const {ClerkLocalAuthProvider} = await import('@/components/auth/clerk-local-auth-provider');
    body = <ClerkLocalAuthProvider locale={appLocale}>{body}</ClerkLocalAuthProvider>;
  }

  return (
    <html data-scroll-behavior="smooth" lang={locale} suppressHydrationWarning>
      <head>
        <script
          nonce={nonce}
          async
          blocking="render"
          data-help-math-theme-bootstrap="true"
          fetchPriority="high"
          src="/learning-theme-bootstrap.js"
        />
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{__html: organizationData}}
          id="help-math-organization"
          type="application/ld+json"
        />
      </head>
      <body>
        {body}
        {process.env.NODE_ENV === 'production' && !isControlledCurrentJsPreview() && !localTexas ? <Analytics /> : null}
      </body>
    </html>
  );
}
