import { useState } from 'react'
import type { AccountControls } from '../account/useAccount'
import { SignInTile } from '../components/AccountPanel'
import { Icon } from '../components/Icon'
import { Scene } from '../components/Scene'
import { DarkButton } from '../components/ui'
import { APK_URL, device } from '../lib/platform'

const HOME_SCREEN = {
  ios: 'רוצים סמל במסך הבית, כמו אפליקציה? לוחצים ב-Safari על כפתור השיתוף, ואז על "הוסף למסך הבית".',
  android: 'רוצים סמל במסך הבית, כמו אפליקציה? בתפריט הדפדפן בוחרים "הוספה למסך הבית".',
  desktop: 'עובד בכל טלפון או מחשב.',
}

/** כניסה ראשונה לאתר: להוריד ל-Android או להמשיך בדפדפן. באייפון אי אפשר להתקין APK. */
export function Welcome({ account, dark, onDark, onWeb }: { account: AccountControls; dark: boolean; onDark: (dark: boolean) => void; onWeb: () => void }) {
  const [downloading, setDownloading] = useState(false)
  const on = device()

  return (
    <main className="welcome">
      <Scene at={0} className="top">
        <div>
          <p>
            <bdi>Driving Theory</bdi>
          </p>
          <h1>הכביש מחכה לכם!</h1>
        </div>
        <DarkButton dark={dark} onDark={onDark} />
      </Scene>
      <p className="pitch">
        תיאוריה בחינם. <strong>יוצאים לדרך!</strong>
      </p>

      <SignInTile account={account} onDone={onWeb} />

      {on !== 'ios' && (
        <section className="tile sea">
          <span className="badge">
            <Icon name="download" />
          </span>
          <strong>להוריד את האפליקציה ל-Android</strong>
          <span>{on === 'desktop' ? 'לחיצה אחת מורידה את קובץ ההתקנה. פותחים אותו בטלפון Android.' : 'לחיצה אחת מורידה את הגרסה האחרונה לטלפון.'}</span>
          <a className="btn primary big" href={APK_URL} onClick={() => setDownloading(true)}>
            <Icon name="download" />
            הורדת האפליקציה
          </a>
          {downloading && (
            <span role="status">ההורדה התחילה. בסיומה פותחים את הקובץ בטלפון, ומאשרים התקנה ממקור לא ידוע אם מתבקשים.</span>
          )}
        </section>
      )}

      <section className="tile sky">
        <span className="badge">
          <Icon name="route" />
        </span>
        <strong>להשתמש כאן, בדפדפן</strong>
        <span>בלי להתקין כלום. {HOME_SCREEN[on]}</span>
        <button className={`btn big ${on === 'ios' ? 'primary' : ''}`} onClick={onWeb}>
          {on === 'ios' ? 'מתחילים' : 'ממשיכים בדפדפן'}
          <Icon name="go" />
        </button>
      </section>
    </main>
  )
}
