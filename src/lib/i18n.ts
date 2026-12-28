import { i18n } from 'astro:config/client'
import { toCodes } from 'astro:i18n'
import { en } from './messages/en'
import { id } from './messages/id'

if (!i18n) {
  throw new Error('`i18n` must be configured in astro.config.ts.')
}

type MessageKey = keyof typeof en

export type Locale = 'en' | 'id'

const MESSAGES: Record<Locale, Record<MessageKey, string>> = { en, id }

export const locales = toCodes(i18n.locales) as Locale[]
export const defaultLocale = i18n.defaultLocale as Locale

for (const locale of locales) {
  if (!(locale in MESSAGES)) {
    throw new Error(`Missing messages for locale "${locale}".`)
  }
}

export function isLocale(value: string | undefined): value is Locale {
  return value !== undefined && (locales as string[]).includes(value)
}

/**
 * Returns the value when it is a known locale, and the default locale otherwise.
 */
export function toLocale(value: string | undefined): Locale {
  if (isLocale(value)) {
    return value
  }
  return defaultLocale
}

/**
 * Static paths for a page in every language. The default one has no prefix.
 */
export function langParams() {
  return locales.map((locale) => ({
    params: { lang: locale === defaultLocale ? undefined : locale },
    props: { locale },
  }))
}

/**
 * Returns a function that reads a text in one language and fills in its `{name}` placeholders.
 */
export function useTranslations(locale: Locale) {
  const messages = MESSAGES[locale]

  return function t(key: MessageKey, values: Record<string, string | number> = {}): string {
    return messages[key].replace(/\{(\w+)\}/g, (placeholder, name: string) =>
      String(values[name] ?? placeholder),
    )
  }
}
