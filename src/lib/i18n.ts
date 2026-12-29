import { DEFAULT_LOCALE, LOCALES, type Locale } from '@lib/locales'
import { en } from './messages/en'
import { id } from './messages/id'

type LangPath = {
  params: { lang: Locale | undefined }
  props: { locale: Locale }
}

type Placeholder<Text extends string> = Text extends `${string}{${infer Name}}${infer Rest}`
  ? Name | Placeholder<Rest>
  : never

type Values<Name extends string> = [Name] extends [never] ? [] : [values: Record<Name, string>]

export type MessageKey = keyof typeof en

type Translate = <Key extends MessageKey>(
  key: Key,
  ...values: Values<Placeholder<(typeof en)[Key]>>
) => string

const MESSAGES: Record<Locale, Record<MessageKey, string>> = { en, id }

export function isLocale(value: string | undefined): value is Locale {
  return LOCALES.some((locale) => locale === value)
}

export function toLocale(value: string | undefined): Locale {
  if (isLocale(value)) {
    return value
  }
  return DEFAULT_LOCALE
}

export function langParams(): LangPath[] {
  return LOCALES.map((locale) => ({
    params: { lang: locale === DEFAULT_LOCALE ? undefined : locale },
    props: { locale },
  }))
}

export function useTranslations(locale: Locale): Translate {
  const messages = MESSAGES[locale]

  return function t(key: MessageKey, values: Record<string, string> = {}): string {
    return messages[key].replace(
      /\{(\w+)\}/g,
      (placeholder, name: string) => values[name] ?? placeholder,
    )
  }
}
