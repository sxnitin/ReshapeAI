import { cookies } from 'next/headers'
import CreativeApp from './CreativeApp'

export default async function HomePage() {
  const cookieStore = await cookies()
  const displayName = cookieStore.get('reshape-display-name')?.value || 'Alex Morgan'
  const apiKey = cookieStore.get('reshape-openai-key')?.value

  return (
    <CreativeApp
      initialDisplayName={displayName}
      initialApiKeyConfigured={Boolean(apiKey)}
      initialApiKeyHint={apiKey ? apiKey.slice(-4) : undefined}
    />
  )
}
