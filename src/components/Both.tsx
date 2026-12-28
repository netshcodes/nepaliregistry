import type { ReactNode } from 'react'
import { useApp } from '../state'
import { translate, type Key, type Lang } from '../i18n'

const LANGS: Lang[] = ['en', 'ne']

/**
 * Both translations of `k`, stacked in one cell of a `.stack` parent with the inactive one hidden,
 * so the parent is always as large as the larger language and switching moves nothing.
 */
export function Both({ k, render }: { k: Key; render?: (text: string, lang: Lang, active: boolean) => ReactNode }) {
  const { lang } = useApp()
  return (
    <>
      {LANGS.map((l) => {
        const active = l === lang
        const text = translate(l)(k)
        return (
          <span key={l} lang={l} className={active ? undefined : 'is-off'} aria-hidden={active ? undefined : true}>
            {render ? render(text, l, active) : text}
          </span>
        )
      })}
    </>
  )
}
