import { expect, test } from 'vitest'
import { isNewer, offer } from './update'

test('compares versions by number, not by text', () => {
  expect(isNewer('v1.0.12', '1.0.9')).toBe(true)
  expect(isNewer('v1.1', '1.0.12')).toBe(true)
  expect(isNewer('v1.0.12', '1.0.12')).toBe(false)
  expect(isNewer('v1.0.9', '1.0.12')).toBe(false)
  expect(isNewer('v1.0.12', 'פיתוח')).toBe(false)
  expect(isNewer('beta', '1.0.1')).toBe(false)
})

test('offers a release only once its APK is ready', () => {
  const apk = { name: 'Driving-Theory.apk', state: 'uploaded' }
  expect(offer({ tag_name: 'v1.0.12', assets: [apk] }, '1.0.11')).toBe('1.0.12')
  expect(offer({ tag_name: 'v1.0.12', assets: [] }, '1.0.11')).toBeNull()
  expect(offer({ tag_name: 'v1.0.12', assets: [{ ...apk, state: 'starter' }] }, '1.0.11')).toBeNull()
  expect(offer({ message: 'rate limit' } as object, '1.0.11')).toBeNull()
})
