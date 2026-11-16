'use server'

import { cookies } from 'next/headers'
import sharp from 'sharp'

const DISPLAY_NAME_COOKIE = 'reshape-display-name'
const OPENAI_API_KEY_COOKIE = 'reshape-openai-key'
const OPENROUTER_API_KEY_COOKIE = 'reshape-openrouter-key'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30

export type SettingsActionState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  displayName?: string
  openAiKeyConfigured?: boolean
  openAiKeyHint?: string
  openRouterKeyConfigured?: boolean
  openRouterKeyHint?: string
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
  const rawOpenAiKey = formData.get('openAiApiKey')
  const rawOpenRouterKey = formData.get('openRouterApiKey')

  if (typeof rawName !== 'string') {
    return { status: 'error', message: 'Enter a valid display name.' }
  }

  const displayName = rawName.trim().replace(/\s+/g, ' ')
  if (displayName.length < 2 || displayName.length > 50) {
    return { status: 'error', message: 'Display name must be between 2 and 50 characters.' }
  }

  const openAiKey = typeof rawOpenAiKey === 'string' ? rawOpenAiKey.trim() : ''
  const openRouterKey = typeof rawOpenRouterKey === 'string' ? rawOpenRouterKey.trim() : ''
  if (
    openAiKey &&
    (!openAiKey.startsWith('sk-') || openAiKey.length < 20 || openAiKey.length > 512)
  ) {
    return { status: 'error', message: 'Enter a valid OpenAI API key beginning with sk-.' }
  }
  if (
    openRouterKey &&
    (!openRouterKey.startsWith('sk-or-') || openRouterKey.length < 20 || openRouterKey.length > 512)
  ) {
    return { status: 'error', message: 'Enter a valid OpenRouter API key beginning with sk-or-.' }
  }

  const cookieStore = await cookies()
  cookieStore.set(DISPLAY_NAME_COOKIE, displayName, cookieOptions)

  if (openAiKey) cookieStore.set(OPENAI_API_KEY_COOKIE, openAiKey, cookieOptions)
  if (openRouterKey) cookieStore.set(OPENROUTER_API_KEY_COOKIE, openRouterKey, cookieOptions)

  const configuredOpenAiKey = openAiKey || cookieStore.get(OPENAI_API_KEY_COOKIE)?.value || ''
  const configuredOpenRouterKey =
    openRouterKey || cookieStore.get(OPENROUTER_API_KEY_COOKIE)?.value || ''
  return {
    status: 'success',
    message:
      openAiKey || openRouterKey
        ? 'Profile and provider keys saved securely.'
        : 'Profile settings saved.',
    displayName,
    openAiKeyConfigured: Boolean(configuredOpenAiKey),
    openAiKeyHint: configuredOpenAiKey ? configuredOpenAiKey.slice(-4) : undefined,
    openRouterKeyConfigured: Boolean(configuredOpenRouterKey),
    openRouterKeyHint: configuredOpenRouterKey ? configuredOpenRouterKey.slice(-4) : undefined,
  }
}

export async function removeApiKey(
  _previousState: SettingsActionState,
  _formData: FormData,
): Promise<SettingsActionState> {
  const cookieStore = await cookies()
  const provider = _formData.get('removeProvider')
  if (provider === 'openrouter') cookieStore.delete(OPENROUTER_API_KEY_COOKIE)
  if (provider === 'openai') cookieStore.delete(OPENAI_API_KEY_COOKIE)
  return {
    status: 'success',
    message: 'Provider key removed from this device.',
    openAiKeyConfigured: provider === 'openai' ? false : undefined,
    openRouterKeyConfigured: provider === 'openrouter' ? false : undefined,
  }
}

export async function verifyGenerationAccess(): Promise<
  { success: true } | { success: false; message: string }
> {
  const cookieStore = await cookies()
  const openAiKey = cookieStore.get(OPENAI_API_KEY_COOKIE)?.value
  const openRouterKey = cookieStore.get(OPENROUTER_API_KEY_COOKIE)?.value

  if (!openRouterKey || !openAiKey) {
    return {
      success: false,
      message:
        'Add both your OpenRouter prompt key and OpenAI image key in Account Settings before generating creatives.',
    }
  }

  return { success: true }
}

type RequestedSize = {
  id: string
  name: string
  platform: string
  w: number
  h: number
  ratio: string
  safe?: number
  rule?: string
}

export type GeneratedCreative = {
  id: string
  image: string
  prompt: string
}

export type GenerationResult =
  | { success: true; outputs: GeneratedCreative[] }
  | { success: false; message: string }

const SAMPLE_IMAGE_URL =
  'https://images.unsplash.com/photo-1727060663194-1252cc195b69?auto=format&fit=crop&w=1600&q=90'

function isRequestedSize(value: unknown): value is RequestedSize {
  if (!value || typeof value !== 'object') return false
  const size = value as Partial<RequestedSize>
  return (
    typeof size.id === 'string' &&
    size.id.length > 0 &&
    size.id.length <= 80 &&
    typeof size.name === 'string' &&
    size.name.length <= 100 &&
    typeof size.platform === 'string' &&
    size.platform.length <= 80 &&
    typeof size.ratio === 'string' &&
    size.ratio.length <= 20 &&
    typeof size.w === 'number' &&
    Number.isInteger(size.w) &&
    size.w >= 256 &&
    size.w <= 4096 &&
    typeof size.h === 'number' &&
    Number.isInteger(size.h) &&
    size.h >= 256 &&
    size.h <= 4096 &&
    (size.safe === undefined ||
      (typeof size.safe === 'number' &&
        Number.isFinite(size.safe) &&
        size.safe >= 0 &&
        size.safe <= 30)) &&
    (size.rule === undefined || (typeof size.rule === 'string' && size.rule.length <= 500))
  )
}

function safeZoneInstruction(size: RequestedSize): string {
  const customInstruction = size.rule?.trim()
  if (size.safe !== undefined || customInstruction) {
    return `${size.safe !== undefined ? `Keep every critical element inside a protected ${size.safe}% margin on all four sides.` : ''} ${
      customInstruction ? `Custom composition rule: ${customInstruction}` : ''
    }`.trim()
  }
  const label = `${size.platform} ${size.name}`.toLowerCase()
  if (label.includes('stor') || label.includes('reel') || size.h / size.w > 1.55) {
    return [
      'Keep every logo, headline, product, face, CTA, and legal line inside the protected center area.',
      'Reserve the top 12% for platform chrome, the bottom 18% for captions and controls, and 7% on both sides.',
      'Only background texture, lighting, and nonessential atmosphere may enter those UI exclusion zones.',
    ].join(' ')
  }
  if (label.includes('youtube') || label.includes('16:9')) {
    return 'Keep all essential content at least 7% from every edge; keep the lower-right 18% visually quiet for player and duration overlays.'
  }
  if (label.includes('hero') || size.w / size.h > 2.5) {
    return 'Keep all essential content within the center 82% horizontally and center 70% vertically so responsive website cropping remains safe.'
  }
  return 'Keep every logo, headline, product, face, CTA, and legal line at least 8% inside all canvas edges.'
}

function buildAdaptivePrompt(size: RequestedSize): string {
  return `Adapt the supplied master advertising creative into a production-ready ${size.platform} ${size.name}.

TARGET CANVAS
- Exact final dimensions: ${size.w} × ${size.h} pixels.
- Exact target aspect ratio: ${size.ratio}.
- Compose specifically for this ratio; do not merely stretch, squeeze, or blindly center-crop the source.

NON-NEGOTIABLE BRAND PROTECTION
- Treat the supplied image as the single source of truth.
- Preserve the product, people, logo, packaging, typography, colors, shadows, and visual identity.
- Preserve all visible written copy character-for-character. Do not rewrite, misspell, duplicate, invent, or remove text.
- Never distort product geometry, faces, hands, logos, or letterforms.
- Keep the main subject at a natural scale with clear visual hierarchy.

SMART ADAPTATION
- Recompose the original layout for the new canvas while retaining its creative intent.
- Extend and outpaint only believable background, lighting, texture, and environmental detail where additional canvas is needed.
- If the target is narrower, reposition and scale the composition intelligently instead of cutting through the subject or text.
- Maintain balanced negative space and premium art direction.

SAFE AREA
${safeZoneInstruction(size)}
- No critical content may touch or cross the protected margins.

OUTPUT
- Return only the finished flat creative. No mockup, frame, crop marks, safe-area lines, labels, explanation, or alternate versions.
- Ensure the protected composition remains correct when the generated image is center-normalized to ${size.w} × ${size.h}.`
}

function modelCanvas(size: RequestedSize): '1024x1024' | '1536x1024' | '1024x1536' {
  const ratio = size.w / size.h
  if (ratio > 1.2) return '1536x1024'
  if (ratio < 0.83) return '1024x1536'
  return '1024x1024'
}

async function optimizePromptWithLing(
  openRouterKey: string,
  size: RequestedSize,
  deterministicBrief: string,
): Promise<string> {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${openRouterKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'inclusionai/ling-3.2-flash',
      messages: [
        {
          role: 'system',
          content:
            'You are a senior creative technologist who writes precise image-edit prompts for adaptive advertising. Rewrite the supplied production brief into one unambiguous prompt. Preserve every requirement, exact dimension, safe-zone percentage, exclusion zone, and brand-protection rule. Do not add commentary, markdown headings, or alternatives. Return only the optimized image-edit prompt.',
        },
        {
          role: 'user',
          content: `Optimize this ${size.platform} ${size.name} adaptation brief:\n\n${deterministicBrief}`,
        },
      ],
      temperature: 0.15,
      max_tokens: 1400,
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(45_000),
  })

  const result = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>
    error?: { message?: string }
  }
  if (!response.ok) {
    throw new Error(result.error?.message || `Prompt optimization failed (${response.status}).`)
  }

  const optimized = result.choices?.[0]?.message?.content?.trim()
  if (!optimized) throw new Error('The prompt optimizer returned an empty result.')

  return `${optimized}

MANDATORY FINAL CONSTRAINTS
- Exact target: ${size.w} × ${size.h} pixels at ${size.ratio}.
- Preserve all source text character-for-character and preserve product, logo, face, and packaging geometry.
- ${safeZoneInstruction(size)}
- Return only one flat finished creative with no guide overlays or explanation.`
}

async function readGeneratedImage(payload: { b64_json?: string; url?: string }): Promise<Buffer> {
  if (payload.b64_json) return Buffer.from(payload.b64_json, 'base64')
  if (payload.url) {
    const response = await fetch(payload.url)
    if (!response.ok) throw new Error('The image provider returned an unreadable result.')
    return Buffer.from(await response.arrayBuffer())
  }
  throw new Error('The image provider did not return image data.')
}

async function generateOne(
  openAiKey: string,
  openRouterKey: string,
  source: Blob,
  size: RequestedSize,
): Promise<GeneratedCreative> {
  const prompt = await optimizePromptWithLing(openRouterKey, size, buildAdaptivePrompt(size))
  const providerForm = new FormData()
  providerForm.set('model', 'gpt-image-1')
  providerForm.set('image', source, 'master-creative.png')
  providerForm.set('prompt', prompt)
  providerForm.set('size', modelCanvas(size))
  providerForm.set('quality', 'medium')
  providerForm.set('output_format', 'webp')

  const response = await fetch('https://api.openai.com/v1/images/edits', {
    method: 'POST',
    headers: { Authorization: `Bearer ${openAiKey}` },
    body: providerForm,
    cache: 'no-store',
    signal: AbortSignal.timeout(120_000),
  })

  const result = (await response.json()) as {
    data?: Array<{ b64_json?: string; url?: string }>
    error?: { message?: string }
  }
  if (!response.ok) {
    throw new Error(result.error?.message || `Image generation failed (${response.status}).`)
  }

  const generated = await readGeneratedImage(result.data?.[0] || {})
  const exactOutput = await sharp(generated)
    .resize(size.w, size.h, { fit: 'cover', position: 'centre' })
    .webp({ quality: 88 })
    .toBuffer()

  return {
    id: size.id,
    image: `data:image/webp;base64,${exactOutput.toString('base64')}`,
    prompt,
  }
}

export async function generateAdaptiveCreatives(formData: FormData): Promise<GenerationResult> {
  const cookieStore = await cookies()
  const openAiKey = cookieStore.get(OPENAI_API_KEY_COOKIE)?.value
  const openRouterKey = cookieStore.get(OPENROUTER_API_KEY_COOKIE)?.value
  if (!openRouterKey || !openAiKey) {
    return {
      success: false,
      message:
        'Add both your OpenRouter prompt key and OpenAI image key in Account Settings before generating creatives.',
    }
  }

  const rawSizes = formData.get('sizes')
  if (typeof rawSizes !== 'string') {
    return { success: false, message: 'No output sizes were provided.' }
  }

  let sizes: unknown
  try {
    sizes = JSON.parse(rawSizes)
  } catch {
    return { success: false, message: 'The requested output sizes are invalid.' }
  }
  if (
    !Array.isArray(sizes) ||
    sizes.length < 1 ||
    sizes.length > 12 ||
    !sizes.every(isRequestedSize)
  ) {
    return { success: false, message: 'Choose between 1 and 12 valid output sizes.' }
  }

  const submittedFile = formData.get('master')
  let source: Blob
  if (submittedFile instanceof File && submittedFile.size > 0) {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(submittedFile.type)) {
      return { success: false, message: 'The master creative must be PNG, JPG, or WEBP.' }
    }
    if (submittedFile.size > 10 * 1024 * 1024) {
      return { success: false, message: 'The master creative must be smaller than 10 MB.' }
    }
    source = submittedFile
  } else {
    const sampleResponse = await fetch(SAMPLE_IMAGE_URL, { cache: 'force-cache' })
    if (!sampleResponse.ok) {
      return { success: false, message: 'The sample master creative could not be loaded.' }
    }
    source = await sampleResponse.blob()
  }

  try {
    const outputs: GeneratedCreative[] = []
    // Generate sequentially to avoid provider rate-limit spikes and preserve predictable ordering.
    for (const size of sizes) {
      outputs.push(await generateOne(openAiKey, openRouterKey, source, size))
    }
    return { success: true, outputs }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Image generation failed. Try again.',
    }
  }
}
