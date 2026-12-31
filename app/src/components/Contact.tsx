export const CONTACT = 'efroniprojects@gmail.com'
export const MAILTO = `mailto:${CONTACT}?subject=${encodeURIComponent(`Driving Theory, גרסה ${__APP_VERSION__}`)}`

/** הלוגו בפינת המסך. לחיצה פותחת מייל ל-Efroni Projects. */
export const Brand = ({ onAsk }: { onAsk?: () => void }) => (
  <a
    className="brand"
    href={MAILTO}
    aria-label="שליחת מייל ל-Efroni Projects"
    onClick={(e) => {
      if (!onAsk) return
      e.preventDefault()
      onAsk()
    }}
  >
    <img src="/logo.webp" alt="" width="720" height="754" />
  </a>
)
