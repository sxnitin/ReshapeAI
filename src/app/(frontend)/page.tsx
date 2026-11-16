import { cookies } from 'next/headers'
import CreativeApp from './CreativeApp'

export default async function HomePage() {
  const cookieStore = await cookies()
  const displayName = cookieStore.get('reshape-display-name')?.value || 'Alex Morgan'
  const openAiKey = cookieStore.get('reshape-openai-key')?.value
  const openRouterKey = cookieStore.get('reshape-openrouter-key')?.value

  return (
    <CreativeApp
      initialDisplayName={displayName}
      initialOpenAiKeyConfigured={Boolean(openAiKey)}
      initialOpenAiKeyHint={openAiKey ? openAiKey.slice(-4) : undefined}
      initialOpenRouterKeyConfigured={Boolean(openRouterKey)}
      initialOpenRouterKeyHint={openRouterKey ? openRouterKey.slice(-4) : undefined}
    />
  )
}
