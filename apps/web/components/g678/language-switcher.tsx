'use client';

import {Languages} from 'lucide-react';
import type {ComponentPropsWithoutRef} from 'react';

import {Link, usePathname} from '@/i18n/navigation';
import type {Locale} from '@/content/types';

// Reload these two private lessons in the selected language. A native anchor
// keeps the explicit locale in the document URL and does no router prefetch.
export function LessonLanguageLink({
  coursePath,
  href,
  locale,
  ...props
}: Omit<ComponentPropsWithoutRef<'a'>, 'href'> & {
  coursePath: string | null;
  href: string;
  locale: Locale;
}) {
  if (
    (coursePath === '/migration-status/g678-course/nms002/1' ||
      coursePath === '/migration-status/g678-course/alg001/6') &&
    (href === coursePath || href === `${coursePath}?mode=focus`)
  ) {
    // These local course routes already select Focus without a mode query.
    return <a {...props} href={`/${locale}${coursePath}`} />;
  }
  return <Link {...props} href={href} locale={locale} prefetch={null} />;
}

export function LanguageSwitcher({
  locale,
  label,
  names
}: {
  locale: Locale;
  label: string;
  names: Record<Locale, string>;
}) {
  const pathname = usePathname();
  const targetLocale: Locale = locale === 'en' ? 'es' : 'en';

  return (
    <LessonLanguageLink
      aria-label={`${label}: ${names[targetLocale]}`}
      className="language-switcher"
      href={pathname}
      locale={targetLocale}
      coursePath={pathname}
    >
      <Languages aria-hidden="true" size={18} />
      <span>{names[targetLocale]}</span>
    </LessonLanguageLink>
  );
}
