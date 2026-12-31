import type {Metadata, Viewport} from 'next';
import {headers} from 'next/headers';
import {notFound} from 'next/navigation';
import {Analytics} from '@vercel/analytics/next';

import {ClerkLocalAuthProvider} from '@/components/auth/clerk-local-auth-provider';
import {SiteFooter} from '@/components/site-footer';
import {SiteHeader} from '@/components/site-header';
import {getSiteContent} from '@/content';
import type {Locale} from '@/content/types';
import {LocaleProvider} from '@/i18n/navigation';
import {routing} from '@/i18n/routing';
import {getSiteUrl, SITE_DESCRIPTION, SITE_NAME} from '@/lib/site';
import {trialDemoEnabled} from '@/lib/trial-demo-access';
import {pilotHost, texasEnabled} from '@/lib/texas-pilot-access';

import 'katex/dist/katex.min.css';
import '../globals.css';

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {default: `${SITE_NAME} · Math language made visible`, template: `%s · ${SITE_NAME}`},
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  category: 'education',
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: {index: true, follow: true}
};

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
  const localTexas = process.env.HELP_MATH_TEXAS_PILOT === '1' &&
    texasEnabled(process.env, pilotHost(await headers()));
  let contentSlot = children;
  if (process.env.NODE_ENV === 'development' && process.env.HELP_MATH_TRIAL_DEMO === '1'
    && trialDemoEnabled(process.env, (await headers()).get('host'))) {
    const {TrialDemoProvider} = await import('@/components/auth/trial-demo-provider');
    contentSlot = <TrialDemoProvider locale={appLocale}>{children}</TrialDemoProvider>;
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

  return (
    <html data-scroll-behavior="smooth" lang={locale} suppressHydrationWarning>
      <head>
        <script
          async
          blocking="render"
          data-help-math-theme-bootstrap="true"
          fetchPriority="high"
          src="/learning-theme-bootstrap.js"
        />
        <script
          dangerouslySetInnerHTML={{__html: organizationData}}
          id="help-math-organization"
          type="application/ld+json"
        />
      </head>
      <body>
        <ClerkLocalAuthProvider locale={appLocale}>
          <LocaleProvider locale={appLocale}>
            <a className="skip-link" href="#main-content">
              {content.skipToContent}
            </a>
            <SiteHeader content={content} locale={appLocale} />
            {contentSlot}
            <SiteFooter content={content} locale={appLocale} />
          </LocaleProvider>
        </ClerkLocalAuthProvider>
        {process.env.NODE_ENV === 'production' && !localTexas ? <Analytics /> : null}
      </body>
    </html>
  );
}
