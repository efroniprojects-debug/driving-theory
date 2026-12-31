// שימוש: node scripts/hash-email.mjs name@gmail.com
import { createHash } from 'node:crypto'
const email = process.argv[2]?.trim().toLowerCase()
if (!email?.includes('@')) {
  console.error('חסרה כתובת: node scripts/hash-email.mjs name@gmail.com')
  process.exit(1)
}
console.log(createHash('sha256').update(email).digest('hex'))
