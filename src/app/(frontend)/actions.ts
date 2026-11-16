'use server'

import { cookies } from 'next/headers'

const DISPLAY_NAME_COOKIE = 'reshape-display-name'
const API_KEY_COOKIE = 'reshape-openai-key'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30

export type SettingsActionState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  displayName?: string
  apiKeyConfigured?: boolean
  apiKeyHint?: string
}

const cookieOptions = {
  httpOnly: true,
  maxAge: COOKIE_MAX_AGE,
  path: '/',
  sameSite: 'strict' as const,
  secure: process.env.NODE_ENV === 'production',
}

export async function saveSettings(
  _previousState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const rawName = formData.get('displayName')
  const rawApiKey = formData.get('apiKey')

  if (typeof rawName !== 'string') {
    return { status: 'error', message: 'Enter a valid display name.' }
  }

  const displayName = rawName.trim().replace(/\s+/g, ' ')
  if (displayName.length < 2 || displayName.length > 50) {
    return { status: 'error', message: 'Display name must be between 2 and 50 characters.' }
  }

  const apiKey = typeof rawApiKey === 'string' ? rawApiKey.trim() : ''
  if (apiKey && (!apiKey.startsWith('sk-') || apiKey.length < 20 || apiKey.length > 512)) {
    return { status: 'error', message: 'Enter a valid OpenAI API key beginning with sk-.' }
  }

  const cookieStore = await cookies()
  cookieStore.set(DISPLAY_NAME_COOKIE, displayName, cookieOptions)

  if (apiKey) {
    cookieStore.set(API_KEY_COOKIE, apiKey, cookieOptions)
  }

  const configuredKey = apiKey || cookieStore.get(API_KEY_COOKIE)?.value || ''
  return {
    status: 'success',
    message: apiKey ? 'Profile and API key saved securely.' : 'Profile settings saved.',
    displayName,
    apiKeyConfigured: Boolean(configuredKey),
    apiKeyHint: configuredKey ? configuredKey.slice(-4) : undefined,
  }
}

export async function removeApiKey(
  _previousState: SettingsActionState,
  _formData: FormData,
): Promise<SettingsActionState> {
  const cookieStore = await cookies()
  cookieStore.delete(API_KEY_COOKIE)
  return {
    status: 'success',
    message: 'API key removed from this device.',
    apiKeyConfigured: false,
  }
}

export async function verifyGenerationAccess(): Promise<
  { success: true } | { success: false; message: string }
> {
  const cookieStore = await cookies()
  const apiKey = cookieStore.get(API_KEY_COOKIE)?.value

  if (!apiKey) {
    return {
      success: false,
      message: 'Add your OpenAI API key in Account Settings before generating creatives.',
    }
  }

  return { success: true }
}
