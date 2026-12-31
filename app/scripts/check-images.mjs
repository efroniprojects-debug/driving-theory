// מוריד כל תמונה פעם אחת ומדפיס אילו שאלות נשארות בלי תמונה. דורש חיבור רשת.
import { readFileSync } from 'node:fs'
const questions = JSON.parse(readFileSync('src/data/questions_enriched.json', 'utf8'))
const byUrl = new Map()
for (const q of questions) {
  if (/^https:\/\//.test(q.imageUrl ?? '')) byUrl.set(q.imageUrl, [...(byUrl.get(q.imageUrl) ?? []), q.id])
}
const queue = [...byUrl.keys()]
const total = queue.length
const failed = []
async function worker() {
  for (let url; (url = queue.shift()); ) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20_000) })
      const type = res.headers.get('content-type') ?? ''
      await res.arrayBuffer()
      if (!res.ok || !type.startsWith('image/')) failed.push([url, `${res.status} ${type}`])
    } catch (e) {
      failed.push([url, e.cause?.code ?? e.name])
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker))
for (const [url, why] of failed) console.log(`✕ שאלות ${byUrl.get(url).join(', ')}: ${why}\n  ${url}`)
console.log(`נבדקו ${total} תמונות, נכשלו ${failed.length}`)
process.exit(failed.length ? 1 : 0)
