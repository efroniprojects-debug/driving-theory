/**
 * רשימת המורשים. זה המקום היחיד שבו היא נשמרת.
 * המאגר ציבורי, ולכן נשמר כאן רק SHA-256 של הכתובת (באותיות קטנות) ולא הכתובת עצמה.
 * כדי להפיק ערך לכתובת חדשה: node scripts/hash-email.mjs name@gmail.com
 */
const ALLOWED = new Set([
  'c77f75581163de297587f75e725657b6321ec14b41b3a36e23b227192c6ade4b',
  'f5c723b8723a5a6242f4ae9e658e6b839b67390e728a1fe314c3c7405fb1e86e',
])

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function isAllowed(email: string | null | undefined): Promise<boolean> {
  if (!email) return false
  return ALLOWED.has(await sha256(email.trim().toLowerCase()))
}
