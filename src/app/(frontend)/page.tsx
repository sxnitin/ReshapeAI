import { cookies } from 'next/headers'
import CreativeApp from './CreativeApp'

export default async function HomePage() {
  const cookieStore = await cookies()
  const displayName = cookieStore.get('reshape-display-name')?.value || 'Alex Morgan'
  const openRouterKey = cookieStore.get('reshape-openrouter-key')?.value
  const imageModel =
    cookieStore.get('reshape-openrouter-image-model')?.value || 'google/gemini-2.5-flash-image'

  return (
    <CreativeApp
      initialDisplayName={displayName}
      initialOpenRouterKeyConfigured={Boolean(openRouterKey)}
      initialOpenRouterKeyHint={openRouterKey ? openRouterKey.slice(-4) : undefined}
      initialImageModel={imageModel}
    />
  )
}
