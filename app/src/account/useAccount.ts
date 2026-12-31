import { useEffect, useRef, useState } from 'react'
import { merge, same } from '../lib/merge'
import { emptyProgress, type Progress } from '../lib/progress'
import { load, remove, save } from '../lib/storage'
import { hold } from '../lib/update'
import type { Account } from './cloud'

/** בלי הגדרות Firebase בבנייה, הכניסה עם Google לא מוצגת והכול נשאר על המכשיר. */
export const accountsOn = __FIREBASE_CONFIG__ !== null

const LINK = 'account'
/** שומרים לכל היותר פעם בדקה באמצע תרגול, כדי להישאר במכסה החינמית */
const EVERY = 60_000

interface Link {
  uid: string
  email: string
  /** ראה Copy ב-merge.ts */
  epoch: number | null
  syncedAt: number
}

export type SyncState = 'ok' | 'syncing' | 'offline' | 'failed' | 'expired'

const cloudCode = () => import('./cloud')
const codeOf = (e: unknown) => String((e as { code?: unknown })?.code ?? '')
const offline = (e: unknown) => !navigator.onLine || /unavailable|network-request-failed/.test(codeOf(e))
const cancelled = (e: unknown) => /popup-closed|cancelled-popup|user-cancelled/.test(codeOf(e)) || /cancell?ed/i.test(String((e as Error)?.message))

/** הודעה למשתמש, או ריק כשהוא עצמו סגר את החלון */
function explain(e: unknown): string {
  if (cancelled(e)) return ''
  console.error('account', e)
  if (offline(e)) return 'אין חיבור לאינטרנט. נסו שוב כשיחזור.'
  if (codeOf(e).includes('popup-blocked')) return 'הדפדפן חסם את החלון של Google. מאשרים חלונות קופצים לאתר ומנסים שוב.'
  return 'זה לא הצליח. שום דבר לא נמחק, אפשר לנסות שוב.'
}

/**
 * חשבון Google וסנכרון. המכשיר הוא תמיד המקור למסכים, והענן מתעדכן ברקע.
 * resting: לא באמצע תרגול או סימולציה, זמן טוב לסנכרן.
 */
export function useAccount(progress: Progress | null, resting: boolean, onProgress: (p: Progress) => void) {
  const [link, showLink] = useState<Link | null>(null)
  const [state, setState] = useState<SyncState>('ok')
  const [ready, setReady] = useState(false)
  const linked = useRef<Link | null>(null)
  const latest = useRef(progress)
  latest.current = progress
  const applied = useRef<Progress | null>(null)
  const dirty = useRef(false)
  const timer = useRef(0)
  const queue = useRef<Promise<unknown>>(Promise.resolve())

  const setLink = (next: Link | null) => {
    linked.current = next
    showLink(next)
    void (next ? save(LINK, next) : remove(LINK))
  }
  const apply = (p: Progress) => {
    applied.current = latest.current = p
    onProgress(p)
  }
  /** סנכרון, יציאה ומחיקה רצים אחד אחד. סנכרון שרץ בזמן מחיקה היה מחזיר את מה שנמחק. */
  const inTurn = <T,>(job: () => Promise<T>): Promise<T> => {
    const turn = queue.current.then(job)
    queue.current = turn.catch(() => {})
    return turn
  }

  const syncNow = async (): Promise<boolean> => {
    const from = linked.current
    const local = latest.current
    if (!from || !local) return false
    clearTimeout(timer.current)
    timer.current = 0
    dirty.current = false
    setState('syncing')
    try {
      const cloud = await cloudCode()
      const result = await cloud.sync(from.uid, { progress: local, epoch: from.epoch })
      // אופס או יובא קובץ באמצע: התוצאה כבר לא רלוונטית, והסנכרון הבא כבר בתור
      if (linked.current !== from) return false
      if (!result) {
        await cloud.signOut()
        setLink(null)
        setState('ok')
        return false
      }
      const replaced = from.epoch !== null && result.epoch !== from.epoch
      // אולי ענו על שאלה בזמן הסנכרון
      const next = replaced ? result.progress : merge(latest.current!, result.progress)
      if (!same(next, latest.current)) apply(next)
      setLink({ ...from, epoch: result.epoch, syncedAt: Date.now() })
      setState('ok')
      return true
    } catch (e) {
      dirty.current = true
      const { SignedOutError } = await cloudCode().catch(() => ({ SignedOutError: null }))
      const expired = (SignedOutError && e instanceof SignedOutError) || /user-token-expired|user-not-found|user-disabled/.test(codeOf(e))
      if (!expired) console.warn('sync', e)
      setState(expired ? 'expired' : offline(e) ? 'offline' : 'failed')
      return false
    }
  }
  const sync = () => inTurn(syncNow)

  // Firebase נטען רק אם כבר נכנסו לחשבון במכשיר הזה
  const loaded = progress !== null
  useEffect(() => {
    if (!accountsOn || !loaded) return
    void load<Link>(LINK).then((saved) => {
      setReady(true)
      if (!saved) return
      linked.current = saved
      showLink(saved)
      void sync()
    })
  }, [loaded])

  useEffect(() => {
    if (!progress || progress === applied.current || !linked.current) return
    dirty.current = true
    timer.current ||= window.setTimeout(sync, EVERY)
  }, [progress])

  useEffect(() => {
    if (resting && dirty.current && linked.current) void sync()
  }, [resting])

  useEffect(() => {
    const onChange = () => {
      const from = linked.current
      if (!from) return
      if (dirty.current || (document.visibilityState === 'visible' && Date.now() - from.syncedAt > EVERY)) void sync()
    }
    document.addEventListener('visibilitychange', onChange)
    addEventListener('online', onChange)
    return () => {
      document.removeEventListener('visibilitychange', onChange)
      removeEventListener('online', onChange)
    }
  }, [])

  const attempt = async (job: () => Promise<string>) => {
    try {
      return await hold(job)
    } catch (e) {
      return explain(e)
    }
  }

  return {
    email: link?.email ?? null,
    /** להציע כניסה במסכים הראשונים. רק אחרי שידוע שאין חשבון, כדי שההצעה לא תהבהב אצל מי שכבר נכנס */
    offer: ready && (!link || state === 'expired'),
    syncedAt: link?.syncedAt ?? 0,
    state,
    sync,
    /** לטעון מראש, כי Safari פותח חלון כניסה רק מיד אחרי הלחיצה */
    prepare: () => void cloudCode().catch(() => {}),

    // כל פעולה מחזירה הודעה להצגה, או ריק
    signIn: () =>
      attempt(async () => {
        const user: Account = await (await cloudCode()).signIn()
        const before = linked.current
        // במכשיר נשארה התקדמות של חשבון אחר שההתחברות שלו פגה. לא מערבבים בין אנשים
        if (before && before.uid !== user.uid) apply(emptyProgress())
        setLink({ ...user, epoch: before?.uid === user.uid ? before.epoch : null, syncedAt: 0 })
        return (await sync()) ? 'נכנסת. ההתקדמות מסונכרנת.' : 'נכנסת, אבל הסנכרון עוד לא הצליח. ננסה שוב לבד.'
      }),

    signOut: () =>
      attempt(() =>
        inTurn(async () => {
          if (!(await syncNow())) return linked.current ? 'לא התנתקת, כי ההתקדמות האחרונה עוד לא נשמרה בחשבון. בודקים את האינטרנט ומנסים שוב.' : ''
          await (await cloudCode()).signOut()
          setLink(null)
          apply(emptyProgress())
          return 'התנתקת. ההתקדמות מחכה בחשבון.'
        }),
      ),

    deleteAccount: () =>
      attempt(() =>
        inTurn(async () => {
          await (await cloudCode()).deleteAccount()
          setLink(null)
          return 'החשבון והנתונים בענן נמחקו. ההתקדמות נשארה במכשיר הזה.'
        }),
      ),

    /** אחרי איפוס או ייבוא: גם החשבון מתחלף, במקום להתמזג */
    replaced: () => {
      const from = linked.current
      if (!from) return
      if (from.epoch !== null) setLink({ ...from, epoch: Math.max(Date.now(), from.epoch + 1) })
      dirty.current = true
      // אחרי הרינדור, כשההתקדמות החדשה כבר כאן
      setTimeout(sync, 0)
    },
  }
}

export type AccountControls = ReturnType<typeof useAccount>
