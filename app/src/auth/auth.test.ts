import { beforeEach, expect, it, vi } from 'vitest'

const plugin = vi.hoisted(() => ({ signInWithGoogle: vi.fn(), getCurrentUser: vi.fn(), signOut: vi.fn() }))
vi.mock('@capacitor-firebase/authentication', () => ({ FirebaseAuthentication: plugin }))
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => true } }))
vi.mock('./allowlist', () => ({ isAllowed: async (e: string) => e === 'ok@example.com' }))

const { NotAllowedError, restoreSession, signIn } = await import('./auth')
const user = (email: string, emailVerified = true) => ({ user: { uid: 'u1', displayName: 'דנה כהן', email, emailVerified } })

beforeEach(() => vi.clearAllMocks())

it('admits an allowed account', async () => {
  plugin.signInWithGoogle.mockResolvedValue(user('ok@example.com'))
  expect(await signIn()).toEqual({ uid: 'u1', name: 'דנה' })
  expect(plugin.signOut).not.toHaveBeenCalled()
})

it('blocks and signs out any other account, at sign-in and on reopening', async () => {
  plugin.signInWithGoogle.mockResolvedValue(user('other@example.com'))
  await expect(signIn()).rejects.toBeInstanceOf(NotAllowedError)
  plugin.getCurrentUser.mockResolvedValue(user('other@example.com'))
  await expect(restoreSession()).rejects.toBeInstanceOf(NotAllowedError)
  plugin.signInWithGoogle.mockResolvedValue(user('ok@example.com', false))
  await expect(signIn()).rejects.toBeInstanceOf(NotAllowedError)
  expect(plugin.signOut).toHaveBeenCalledTimes(3)
})
