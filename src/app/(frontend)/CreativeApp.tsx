'use client'

import { useActionState, useEffect, useMemo, useRef, useState } from 'react'
import {
  generateAdaptiveCreatives,
  removeApiKey,
  saveSettings,
  verifyGenerationAccess,
  type GeneratedCreative,
  type SettingsActionState,
} from './actions'

type View = 'create' | 'generating' | 'review' | 'history' | 'templates' | 'settings'
type Size = {
  id: string
  name: string
  platform: string
  w: number
  h: number
  ratio: string
  group: string
  custom?: boolean
  safe?: number
  rule?: string
}

type MasterCreative = {
  id: string
  url: string
  name: string
  file?: File
}

const SAMPLE =
  'https://images.unsplash.com/photo-1727060663194-1252cc195b69?auto=format&fit=crop&w=1600&q=90'
const ALT_IMAGES = [
  'https://images.unsplash.com/photo-1623143445418-40c192fa3d11?auto=format&fit=crop&w=1000&q=85',
  'https://images.unsplash.com/photo-1621770522934-bfcc3b284df7?auto=format&fit=crop&w=1000&q=85',
  'https://images.unsplash.com/photo-1618331918611-9ccb28339904?auto=format&fit=crop&w=1000&q=85',
]

const baseSizes: Size[] = [
  {
    id: 'ig-square',
    name: 'Feed Square',
    platform: 'Instagram',
    w: 1080,
    h: 1080,
    ratio: '1:1',
    group: 'Instagram & Meta',
  },
  {
    id: 'ig-portrait',
    name: 'Feed Portrait',
    platform: 'Instagram',
    w: 1080,
    h: 1350,
    ratio: '4:5',
    group: 'Instagram & Meta',
  },
  {
    id: 'ig-story',
    name: 'Stories & Reels',
    platform: 'Instagram',
    w: 1080,
    h: 1920,
    ratio: '9:16',
    group: 'Instagram & Meta',
  },
  {
    id: 'ig-landscape',
    name: 'Carousel Landscape',
    platform: 'Meta',
    w: 1080,
    h: 566,
    ratio: '1.91:1',
    group: 'Instagram & Meta',
  },
  {
    id: 'li-image',
    name: 'Single Image',
    platform: 'LinkedIn',
    w: 1200,
    h: 627,
    ratio: '1.91:1',
    group: 'LinkedIn & X',
  },
  {
    id: 'li-square',
    name: 'Square Post',
    platform: 'LinkedIn',
    w: 1200,
    h: 1200,
    ratio: '1:1',
    group: 'LinkedIn & X',
  },
  {
    id: 'x-post',
    name: 'Post Image',
    platform: 'X / Twitter',
    w: 1600,
    h: 900,
    ratio: '16:9',
    group: 'LinkedIn & X',
  },
  {
    id: 'yt-thumb',
    name: 'YouTube Thumbnail',
    platform: 'YouTube',
    w: 1920,
    h: 1080,
    ratio: '16:9',
    group: 'YouTube & Web Display',
  },
  {
    id: 'web-hero',
    name: 'Website Hero',
    platform: 'Web Display',
    w: 1920,
    h: 600,
    ratio: '3.2:1',
    group: 'YouTube & Web Display',
  },
]

const starterTemplates: Size[] = [
  {
    id: 'custom-tiktok',
    name: 'TikTok Spark Ad',
    platform: 'Custom',
    w: 1080,
    h: 1920,
    ratio: '9:16',
    group: 'Custom Sizes',
    custom: true,
    safe: 14,
    rule: 'Keep product and headline above the bottom UI zone.',
  },
  {
    id: 'custom-retail',
    name: 'Retail Media Banner',
    platform: 'Custom',
    w: 1440,
    h: 480,
    ratio: '3:1',
    group: 'Custom Sizes',
    custom: true,
    safe: 8,
    rule: 'Keep the product in the right third and preserve logo scale.',
  },
  {
    id: 'custom-email',
    name: 'Email Feature Block',
    platform: 'Custom',
    w: 1200,
    h: 800,
    ratio: '3:2',
    group: 'Custom Sizes',
    custom: true,
    safe: 10,
    rule: 'Prioritize centered composition and readable headline contrast.',
  },
]

const defaultSelected = new Set([
  'ig-square',
  'ig-portrait',
  'ig-story',
  'li-image',
  'x-post',
  'yt-thumb',
])

const historyRuns = [
  {
    id: 42,
    name: 'Glow&Me Serum Campaign',
    file: 'glow-me_master_v8.png',
    date: 'Today • 11:42 AM',
    count: 6,
    image: SAMPLE,
    platforms: ['Instagram', 'LinkedIn'],
  },
  {
    id: 41,
    name: 'Serein Night Essentials',
    file: 'serein_night_launch.jpg',
    date: 'Nov 16, 2026 • 5:15 PM',
    count: 8,
    image: ALT_IMAGES[0],
    platforms: ['Instagram'],
  },
  {
    id: 40,
    name: 'Botanica Drop 02',
    file: 'botanica_editorial.webp',
    date: 'Nov 14, 2026 • 2:08 PM',
    count: 4,
    image: ALT_IMAGES[1],
    platforms: ['LinkedIn'],
  },
  {
    id: 39,
    name: 'Mono / Skin Retargeting',
    file: 'mono_skin_master.png',
    date: 'Nov 11, 2026 • 9:32 AM',
    count: 12,
    image: ALT_IMAGES[2],
    platforms: ['Instagram', 'LinkedIn'],
  },
]

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    create: (
      <>
        <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
        <path d="m18.4 5.6-2 2M7.6 16.4l-2 2M5.6 5.6l2 2M16.4 16.4l2 2" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    history: (
      <>
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
        <path d="M3 3v5h5M12 7v5l3 2" />
      </>
    ),
    frame: (
      <>
        <path d="M4 7V4h3M17 4h3v3M20 17v3h-3M7 20H4v-3" />
        <path d="M9 8h6v8H9z" />
      </>
    ),
    upload: (
      <>
        <path d="M12 16V4m0 0L7 9m5-5 5 5" />
        <path d="M5 15v4h14v-4" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    close: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
    back: <path d="m15 18-6-6 6-6" />,
    download: (
      <>
        <path d="M12 3v12m0 0 5-5m-5 5-5-5" />
        <path d="M5 19h14" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 7v5h-5" />
        <path d="M4 17v-5h5" />
        <path d="M6.1 8A7 7 0 0 1 18 6l2 6M18 16a7 7 0 0 1-12 2l-2-6" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    dots: (
      <>
        <circle cx="5" cy="12" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
      </>
    ),
    collapse: (
      <>
        <path d="m14 7-5 5 5 5" />
        <path d="M20 4v16" />
      </>
    ),
    filter: (
      <>
        <path d="M4 6h16M7 12h10M10 18h4" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    chevronRight: <path d="m9 18 6-6-6-6" />,
    chevronDown: <path d="m6 9 6 6 6-6" />,
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.8 1.8 0 0 0 .36 2l.06.06-2.12 2.12-.06-.06a1.8 1.8 0 0 0-2-.36 1.8 1.8 0 0 0-1.1 1.65V20.5h-3v-.09a1.8 1.8 0 0 0-1.1-1.65 1.8 1.8 0 0 0-2 .36l-.06.06-2.12-2.12.06-.06a1.8 1.8 0 0 0 .36-2A1.8 1.8 0 0 0 5 13.9H4.5v-3H5a1.8 1.8 0 0 0 1.65-1.1 1.8 1.8 0 0 0-.36-2l-.06-.06 2.12-2.12.06.06a1.8 1.8 0 0 0 2 .36A1.8 1.8 0 0 0 11.5 4.4V4h3v.4a1.8 1.8 0 0 0 1.1 1.65 1.8 1.8 0 0 0 2-.36l.06-.06 2.12 2.12-.06.06a1.8 1.8 0 0 0-.36 2A1.8 1.8 0 0 0 21 10.9h.5v3H21A1.8 1.8 0 0 0 19.4 15Z" />
      </>
    ),
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function Rail({
  view,
  onNavigate,
  expanded,
  onToggleExpanded,
  displayName,
}: {
  view: View
  onNavigate: (v: View) => void
  expanded: boolean
  onToggleExpanded: () => void
  displayName: string
}) {
  return (
    <aside className="rail">
      <div className="rail-brand">
        <button className="monogram" onClick={() => onNavigate('create')} aria-label="Reshape home">
          <span>R</span>
        </button>
        <span className="brand-pulse" />
        <button className="brand-wordmark" onClick={() => onNavigate('create')}>
          <strong>RESHAPE AI</strong>
        </button>
      </div>
      <nav>
        <span className="rail-section-label">WORKSPACE</span>
        <button
          className={
            view === 'create' || view === 'generating' || view === 'review' ? 'active' : ''
          }
          onClick={() => onNavigate('create')}
          data-label={expanded ? undefined : 'Create studio'}
          aria-label="Create studio"
        >
          <Icon name="create" />
          <span className="nav-copy">
            <strong>Create</strong>
            <small>New resize batch</small>
          </span>
        </button>
        <button
          className={view === 'history' ? 'active' : ''}
          onClick={() => onNavigate('history')}
          data-label={expanded ? undefined : 'History archive'}
          aria-label="History archive"
        >
          <Icon name="history" />
          <span className="nav-copy">
            <strong>History</strong>
            <small>Previous generations</small>
          </span>
        </button>
        <span className="rail-divider" />
        <button
          className={view === 'templates' ? 'active' : ''}
          onClick={() => onNavigate('templates')}
          data-label={expanded ? undefined : 'Custom templates'}
          aria-label="Custom templates"
        >
          <Icon name="frame" />
          <span className="nav-copy">
            <strong>Templates</strong>
            <small>Custom formats</small>
          </span>
        </button>
      </nav>
      <div className="rail-bottom">
        <button
          className="plan-badge"
          data-label={expanded ? undefined : 'Unlimited Pro'}
          aria-label="Unlimited Pro plan"
        >
          <span>∞</span>
          <span className="plan-copy">
            <strong>Unlimited Pro</strong>
            <small>Active plan</small>
          </span>
        </button>
        <div className={`account-row ${view === 'settings' ? 'active' : ''}`}>
          <button
            className="avatar"
            data-label={expanded ? undefined : 'Account settings'}
            aria-label="Account settings"
            onClick={() => onNavigate('settings')}
          >
            {displayName
              .split(' ')
              .map((part) => part[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()}
            <i />
          </button>
          <button className="account-copy" onClick={() => onNavigate('settings')}>
            <strong>{displayName}</strong>
            <small>Creative Director</small>
          </button>
        </div>
        <button className="collapse-button" onClick={onToggleExpanded}>
          <Icon name="collapse" size={16} />
          <span>Collapse sidebar</span>
        </button>
      </div>
    </aside>
  )
}

function RatioShape({ item }: { item: Size }) {
  const max = 36
  const ratio = item.w / item.h
  const width = ratio >= 1 ? max : Math.max(15, max * ratio)
  const height = ratio >= 1 ? Math.max(13, max / ratio) : max
  return (
    <div className="ratio-stage">
      <div className="ratio-shape" style={{ width, height }}>
        <span />
      </div>
    </div>
  )
}

function SizeCard({
  item,
  selected,
  onToggle,
}: {
  item: Size
  selected: boolean
  onToggle: () => void
}) {
  return (
    <button className={`size-card ${selected ? 'selected' : ''}`} onClick={onToggle}>
      <div className="size-card-top">
        <RatioShape item={item} />
        <span className="check-ring">{selected && <Icon name="check" size={13} />}</span>
      </div>
      <div className="size-copy">
        <strong>{item.name}</strong>
        <span>{item.platform}</span>
        <code>
          {item.w} × {item.h} · {item.ratio}
        </code>
      </div>
    </button>
  )
}

function CreateStudio({
  sizes,
  selected,
  masters,
  onAddMasters,
  onRemoveMaster,
  onToggle,
  onSelectAll,
  onClear,
  onCustom,
  onGenerate,
}: {
  sizes: Size[]
  selected: Set<string>
  masters: MasterCreative[]
  onAddMasters: (files: File[]) => void
  onRemoveMaster: (id: string) => void
  onToggle: (id: string) => void
  onSelectAll: () => void
  onClear: () => void
  onCustom: () => void
  onGenerate: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const groups = [...new Set(sizes.map((s) => s.group))]
  const handleFile = (files: FileList | null) => {
    if (!files) return
    onAddMasters(Array.from(files))
    if (input.current) input.current.value = ''
  }
  return (
    <main className="main create-main">
      <header className="page-header">
        <div>
          <h1>One master. Every format.</h1>
          <p>AI-powered resizing that protects what matters and expands what’s possible.</p>
        </div>
      </header>

      <section className="workspace-section upload-section">
        <div className="section-label">
          <span>01</span>
          <div>
            <h2>Master creative</h2>
            <p>Upload your source design</p>
          </div>
        </div>
        {masters.length === 0 ? (
          <div
            className="dropzone"
            onClick={() => input.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              handleFile(e.dataTransfer.files)
            }}
          >
            <input
              ref={input}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              hidden
              onChange={(e) => handleFile(e.target.files)}
            />
            <div className="upload-icon">
              <Icon name="upload" size={22} />
            </div>
            <div className="upload-copy">
              <strong>Drop up to 4 master creatives here</strong>
              <span>
                We’ll analyze the layout, protect key elements, and adapt it intelligently.
              </span>
            </div>
            <div className="drop-actions">
              <button className="browse-btn">
                <Icon name="upload" size={15} />
                Choose creative
              </button>
            </div>
            <div className="upload-formats">
              <span>PNG</span>
              <span>JPG</span>
              <span>WEBP</span>
              <i />
              <small>Up to 4K · 10 MB maximum</small>
            </div>
          </div>
        ) : (
          <div className="uploaded-row multi-master-row">
            {masters.map((master, index) => (
              <article className="master-card" key={master.id}>
                <img src={master.url} alt={master.name} />
                <div className="master-info">
                  <div className="lock-badge">
                    <span>◆</span> MASTER {index + 1} · PROTECTED
                  </div>
                  <strong>{master.name}</strong>
                  <code>
                    {master.file ? `${(master.file.size / 1024 / 1024).toFixed(1)} MB` : 'ARCHIVED'}
                  </code>
                </div>
                <button
                  className="more-btn remove-master"
                  onClick={() => onRemoveMaster(master.id)}
                  aria-label={`Remove ${master.name}`}
                >
                  <Icon name="close" size={15} />
                </button>
              </article>
            ))}
            {masters.length < 4 && (
              <button className="add-more" onClick={() => input.current?.click()}>
                <Icon name="plus" />
                <span>Add more images</span>
                <small>{4 - masters.length} slots remaining</small>
              </button>
            )}
            <input
              ref={input}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              hidden
              onChange={(e) => handleFile(e.target.files)}
            />
          </div>
        )}
      </section>

      <section className="workspace-section sizes-section">
        <div className="sizes-heading">
          <div className="section-label">
            <span>02</span>
            <div>
              <h2>Target formats</h2>
              <p>Choose every canvas you need</p>
            </div>
          </div>
          <div className="bulk-actions">
            <button onClick={onSelectAll}>Select all popular</button>
            <i />
            <button onClick={onClear}>Clear</button>
            <button className="custom-btn" onClick={onCustom}>
              <Icon name="plus" size={15} /> Custom size
            </button>
          </div>
        </div>
        {groups.map((group) => (
          <div className="format-group" key={group}>
            <h3>
              {group}
              <span>{sizes.filter((s) => s.group === group).length} formats</span>
            </h3>
            <div className="size-grid">
              {sizes
                .filter((s) => s.group === group)
                .map((item) => (
                  <SizeCard
                    key={item.id}
                    item={item}
                    selected={selected.has(item.id)}
                    onToggle={() => onToggle(item.id)}
                  />
                ))}
            </div>
          </div>
        ))}
      </section>
      <div className="sticky-spacer" />
      <div className="action-dock">
        <div className="batch-math">
          <span className="stack-icon">
            <i />
            <i />
            <i />
          </span>
          <div>
            <strong>
              <code>{masters.length}</code> Master {masters.length === 1 ? 'Creative' : 'Creatives'}{' '}
              <b>×</b> <code>{selected.size}</code> Selected Sizes <b>=</b>{' '}
              <em>{masters.length * selected.size} Outputs</em>
            </strong>
            <small>AI render time varies by format and provider load</small>
          </div>
        </div>
        <button
          className="generate-btn"
          disabled={masters.length === 0 || selected.size === 0}
          onClick={onGenerate}
        >
          Generate Creatives
        </button>
      </div>
    </main>
  )
}

function Generating({
  progress,
  image,
  count,
  onSkip,
}: {
  progress: number
  image: string
  count: number
  onSkip: () => void
}) {
  const step = progress < 28 ? 0 : progress < 58 ? 1 : 2
  return (
    <main className="generation-screen">
      <div className="generation-top">
        <div className="brand-lock">
          <span className="mini-logo">R</span>
          <span>RESHAPE</span>
        </div>
        <span>AI GENERATION ENGINE · LIVE</span>
      </div>
      <div className="gen-content">
        <div className="render-stage">
          <div className="orbit orbit-wide" />
          <div className="orbit orbit-tall" />
          <div className="target-corners" />
          <div className="master-visual">
            <img src={image} alt="Master creative being analyzed" />
            <div className="scanline" />
            <span className="subject-tag">SUBJECT LOCKED</span>
          </div>
          <span className="axis axis-x" />
          <span className="axis axis-y" />
        </div>
        <div className="gen-info">
          <div className="live-pill">
            <i /> Generating your batch
          </div>
          <h1>
            Adapting across <em>{count}</em> canvases
          </h1>
          <p>
            Our creative engine is extending your world while keeping every product detail and word
            pixel-perfect.
          </p>
          <div className="steps">
            {[
              'Analyzing subject boundaries & locking typography',
              'Preserving brand logo & product geometry',
              `Extending studio lighting & background across ${count} aspect ratios`,
            ].map((text, i) => (
              <div className={`${i < step ? 'done' : i === step ? 'working' : ''}`} key={text}>
                <span>
                  {i < step ? (
                    <Icon name="check" size={13} />
                  ) : i === step ? (
                    <i className="spinner" />
                  ) : (
                    '·'
                  )}
                </span>
                {text}
                {i === step && <small>PROCESSING</small>}
              </div>
            ))}
          </div>
          <div className="progress-meta">
            <strong>{Math.round(progress)}%</strong>
            <code>
              {progress < 95 ? '00:0' + Math.max(1, Math.ceil((100 - progress) / 25)) : '00:00'}{' '}
              REMAINING
            </code>
          </div>
          <div className="progress-track">
            <span style={{ width: `${progress}%` }} />
          </div>
          <button className="skip-btn" onClick={onSkip}>
            Skip / View ready
          </button>
        </div>
      </div>
    </main>
  )
}

function CreativeVisual({ image, safe }: { image: string; safe: boolean }) {
  return (
    <div className="creative-visual">
      <img src={image} alt="" />
      <div className="creative-treatment" />
      <div className="campaign-copy">
        <small>GLOW&ME</small>
        <strong>
          YOUR SKIN,
          <br />
          AMPLIFIED.
        </strong>
        <span>Advanced radiance serum</span>
      </div>
      {safe && (
        <div className="safe-zone">
          <span>SAFE ZONE</span>
        </div>
      )}
    </div>
  )
}

function OutputCard({
  item,
  globalSafe,
  image,
  masterName,
  onToast,
}: {
  item: Size
  globalSafe: boolean
  image: string
  masterName: string
  onToast: (s: string) => void
}) {
  const [safe, setSafe] = useState(false)
  const [regen, setRegen] = useState(false)
  const visualAspect = Math.max(0.72, Math.min(1.78, item.w / item.h))
  return (
    <article className="output-card">
      <header>
        <div>
          <strong>
            {item.platform} {item.name}
          </strong>
          <span className="output-master-name">{masterName}</span>
          <code>
            {item.w} × {item.h} · {item.ratio}
          </code>
        </div>
        <span className="preserved">
          <i /> 100% SUBJECT PRESERVED
        </span>
      </header>
      <div className="output-matte">
        <div
          className={`output-canvas ${regen ? 'regenerating' : ''}`}
          style={{ aspectRatio: visualAspect }}
        >
          <CreativeVisual image={image} safe={safe || globalSafe} />
          {regen && (
            <div className="regen-overlay">
              <i className="spinner" /> Re-rendering
            </div>
          )}
        </div>
      </div>
      <footer>
        <button className={safe ? 'on' : ''} onClick={() => setSafe(!safe)}>
          <Icon name="eye" size={15} /> Safe zone
        </button>
        <div>
          <button
            onClick={() => {
              setRegen(true)
              setTimeout(() => {
                setRegen(false)
                onToast(`${item.name} regenerated`)
              }, 900)
            }}
          >
            <Icon name="refresh" size={15} /> Regenerate
          </button>
          <button className="png-btn" onClick={() => onToast(`${item.name}.png downloaded`)}>
            <Icon name="download" size={15} /> PNG
          </button>
        </div>
      </footer>
    </article>
  )
}

function Review({
  sizes,
  masters,
  generatedImages,
  onBack,
  onToast,
}: {
  sizes: Size[]
  masters: MasterCreative[]
  generatedImages: Record<string, string>
  onBack: () => void
  onToast: (s: string) => void
}) {
  const [safe, setSafe] = useState(false)
  const [downloadOpen, setDownloadOpen] = useState(false)
  const reviewTitle = masters.length === 1 ? masters[0]?.name : `${masters.length} master creatives`
  return (
    <main className="main review-main">
      <header className="review-header">
        <div className="review-title">
          <button onClick={onBack}>
            <Icon name="back" />
          </button>
          <div>
            <h1>{reviewTitle}</h1>
          </div>
        </div>
        <div className="review-actions">
          <label>
            Show safe-zone guides{' '}
            <button className={`switch ${safe ? 'on' : ''}`} onClick={() => setSafe(!safe)}>
              <span />
            </button>
          </label>
          <div className="download-menu">
            <button
              className="download-all"
              onClick={() => setDownloadOpen((open) => !open)}
              aria-expanded={downloadOpen}
            >
              <Icon name="download" /> Download all
              <span>.ZIP · 18.4 MB</span>
              <Icon name="chevronDown" size={14} />
            </button>
            {downloadOpen && (
              <div className="download-options">
                <span>DOWNLOAD FORMAT</span>
                {[
                  ['PNG', 'Best quality · Transparent'],
                  ['JPG', 'Smaller files · Web ready'],
                  ['WEBP', 'Optimized · Modern web'],
                ].map(([format, description]) => (
                  <button
                    key={format}
                    onClick={() => {
                      onToast(
                        `${masters.length === 1 ? masters[0].name.replace(/\.[^.]+$/, '') : 'creative-batch'}_${format}.zip downloaded`,
                      )
                      setDownloadOpen(false)
                    }}
                  >
                    <strong>{format}</strong>
                    <small>{description}</small>
                    <Icon name="download" size={14} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>
      <div className="review-summary">
        <div>
          <strong>{masters.length * sizes.length} creatives generated</strong>
          <p>Inspect comparisons, toggle safe zones, or export the complete size pack.</p>
        </div>
        <div className="summary-stats">
          <span>
            <strong>{masters.length * sizes.length}</strong> OUTPUTS
          </span>
          <span>
            <strong>4K</strong> MAX QUALITY
          </span>
          <span>
            <strong>8s</strong> RENDER TIME
          </span>
        </div>
      </div>
      <div className="output-grid">
        {masters.flatMap((master, masterIndex) =>
          sizes.map((size) => (
            <OutputCard
              key={`${master.id}:${size.id}`}
              item={size}
              image={generatedImages[`${masterIndex}:${size.id}`] || master.url}
              masterName={master.name}
              globalSafe={safe}
              onToast={onToast}
            />
          )),
        )}
      </div>
    </main>
  )
}

function History({
  onOpen,
  onToast,
}: {
  onOpen: (image: string, fileName: string) => void
  onToast: (s: string) => void
}) {
  const [query, setQuery] = useState('')
  const [platform, setPlatform] = useState('All platforms')
  const [dateRange, setDateRange] = useState('All time')
  const [batchSize, setBatchSize] = useState('All batches')
  const [filterOpen, setFilterOpen] = useState(false)
  const [page, setPage] = useState(1)
  const pageSize = 3
  const filtered = historyRuns.filter((run) => {
    const matchesQuery = (run.name + run.file + run.id).toLowerCase().includes(query.toLowerCase())
    const matchesPlatform = platform === 'All platforms' || run.platforms.includes(platform)
    const matchesDate =
      dateRange === 'All time' ||
      (dateRange === 'Today' && run.date.startsWith('Today')) ||
      (dateRange === 'Last 7 days' && run.id >= 40)
    const matchesSize =
      batchSize === 'All batches' ||
      (batchSize === 'Large · 6+ outputs' && run.count >= 6) ||
      (batchSize === 'Small · 1–5 outputs' && run.count < 6)
    return matchesQuery && matchesPlatform && matchesDate && matchesSize
  })
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const visibleRuns = filtered.slice((page - 1) * pageSize, page * pageSize)
  const hasFilters =
    query || platform !== 'All platforms' || dateRange !== 'All time' || batchSize !== 'All batches'

  useEffect(() => setPage(1), [query, platform, dateRange, batchSize])

  const clearFilters = () => {
    setQuery('')
    setPlatform('All platforms')
    setDateRange('All time')
    setBatchSize('All batches')
  }

  return (
    <main className="main history-main">
      <header className="page-header history-header">
        <div>
          <h1>Generation history</h1>
          <p>Return to any campaign, inspect its outputs, or re-download the pack.</p>
        </div>
      </header>
      <div className="filter-bar">
        <div className="history-search">
          <Icon name="search" size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search campaign, batch, or filename"
            aria-label="Search generation history"
          />
          {query ? (
            <button onClick={() => setQuery('')} aria-label="Clear search">
              <Icon name="close" size={14} />
            </button>
          ) : (
            <kbd>⌘ K</kbd>
          )}
        </div>
        <div className="history-filter-actions">
          {hasFilters && (
            <button className="clear-filter-button" onClick={clearFilters}>
              Clear filters
            </button>
          )}
          <button
            className={`filter-menu-trigger ${hasFilters ? 'has-filters' : ''}`}
            onClick={() => setFilterOpen((open) => !open)}
            aria-expanded={filterOpen}
          >
            <Icon name="filter" size={15} />
            Filters
            {hasFilters && (
              <span>
                {
                  [
                    platform !== 'All platforms',
                    dateRange !== 'All time',
                    batchSize !== 'All batches',
                  ].filter(Boolean).length
                }
              </span>
            )}
          </button>
          {filterOpen && (
            <div className="filter-popover">
              <header>
                <div>
                  <strong>Filter history</strong>
                  <small>Narrow down generation runs</small>
                </div>
                <button onClick={() => setFilterOpen(false)} aria-label="Close filters">
                  <Icon name="close" size={15} />
                </button>
              </header>
              <div className="filter-group">
                <span>Platform</span>
                <div>
                  {['All platforms', 'Instagram', 'LinkedIn'].map((option) => (
                    <button
                      className={platform === option ? 'selected' : ''}
                      onClick={() => setPlatform(option)}
                      key={option}
                    >
                      {option}
                      {platform === option && <Icon name="check" size={13} />}
                    </button>
                  ))}
                </div>
              </div>
              <div className="filter-group">
                <span>Date created</span>
                <div>
                  {['All time', 'Today', 'Last 7 days'].map((option) => (
                    <button
                      className={dateRange === option ? 'selected' : ''}
                      onClick={() => setDateRange(option)}
                      key={option}
                    >
                      {option}
                      {dateRange === option && <Icon name="check" size={13} />}
                    </button>
                  ))}
                </div>
              </div>
              <div className="filter-group">
                <span>Batch size</span>
                <div>
                  {['All batches', 'Large · 6+ outputs', 'Small · 1–5 outputs'].map((option) => (
                    <button
                      className={batchSize === option ? 'selected' : ''}
                      onClick={() => setBatchSize(option)}
                      key={option}
                    >
                      {option}
                      {batchSize === option && <Icon name="check" size={13} />}
                    </button>
                  ))}
                </div>
              </div>
              <footer>
                <button onClick={clearFilters} disabled={!hasFilters}>
                  Reset all
                </button>
                <button className="apply-filters" onClick={() => setFilterOpen(false)}>
                  Show {filtered.length} results
                </button>
              </footer>
            </div>
          )}
        </div>
      </div>
      <div className="history-results-meta">
        <div>
          <strong>{filtered.length} runs</strong>
          <span>{hasFilters ? 'matching your filters' : 'in your creative archive'}</span>
        </div>
        <span>
          <Icon name="calendar" size={13} /> Sorted by newest
        </span>
      </div>
      <div className="history-list">
        <div className="list-head">
          <span>MASTER INPUT</span>
          <span>GENERATED FORMATS</span>
          <span>ACTIONS</span>
        </div>
        {visibleRuns.map((run) => (
          <article className="history-row" key={run.id}>
            <div className="history-source">
              <img src={run.image} alt="" />
              <div>
                <span className="batch-id">BATCH #{String(run.id).padStart(3, '0')}</span>
                <strong>{run.name}</strong>
                <code>{run.file}</code>
                <small>{run.date}</small>
              </div>
            </div>
            <div className="mini-outputs">
              <div className="mini-strip">
                {['1:1', '4:5', '9:16', '16:9'].map((r, i) => (
                  <div key={r} style={{ aspectRatio: r.replace(':', '/') }}>
                    <img src={run.image} alt="" />
                    <span>{r}</span>
                    {i === 3 && run.count > 4 && <b>+{run.count - 3}</b>}
                  </div>
                ))}
              </div>
              <span>
                <strong>{run.count} sizes generated</strong>
                <small>PNG · High quality</small>
              </span>
            </div>
            <div className="history-actions">
              <button className="open-review" onClick={() => onOpen(run.image, run.file)}>
                Open in review
              </button>
              <button
                className="zip-icon"
                aria-label="Download ZIP"
                onClick={() => onToast(`${run.name}.zip downloaded`)}
              >
                <Icon name="download" />
              </button>
            </div>
          </article>
        ))}
        {!filtered.length && <div className="empty-state">No campaigns match your search.</div>}
        {!!filtered.length && (
          <div className="history-pagination">
            <span>
              Showing <strong>{(page - 1) * pageSize + 1}</strong>–
              <strong>{Math.min(page * pageSize, filtered.length)}</strong> of{' '}
              <strong>{filtered.length}</strong>
            </span>
            <div>
              <button
                className="pagination-arrow previous"
                disabled={page === 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                aria-label="Previous page"
              >
                <Icon name="chevronRight" size={15} />
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                <button
                  className={page === number ? 'active' : ''}
                  onClick={() => setPage(number)}
                  key={number}
                >
                  {number}
                </button>
              ))}
              <button
                className="pagination-arrow"
                disabled={page === totalPages}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                aria-label="Next page"
              >
                <Icon name="chevronRight" size={15} />
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

function Templates({
  templates,
  onCreate,
  onUse,
  onDelete,
}: {
  templates: Size[]
  onCreate: () => void
  onUse: (id: string) => void
  onDelete: (id: string) => void
}) {
  return (
    <main className="main templates-main">
      <header className="page-header templates-header">
        <div>
          <h1>Custom templates</h1>
          <p>Manage reusable dimensions, safe zones, and AI composition rules.</p>
        </div>
        <button className="create-template-button" onClick={onCreate}>
          <Icon name="plus" size={16} /> Create custom template
        </button>
      </header>

      <div className="template-overview">
        <div>
          <strong>{templates.length}</strong>
          <span>Saved templates</span>
        </div>
        <div>
          <strong>{templates.reduce((total, template) => total + (template.safe || 0), 0)}%</strong>
          <span>Combined safe margins</span>
        </div>
        <p>
          Templates appear automatically in the target format selector and can be added to any new
          generation batch.
        </p>
      </div>

      <div className="templates-toolbar">
        <div>
          <h2>Your templates</h2>
          <span>Reusable across every campaign</span>
        </div>
        <code>UPDATED JUST NOW</code>
      </div>

      <div className="template-grid">
        {templates.map((template) => (
          <article className="template-card" key={template.id}>
            <div className="template-preview">
              <div
                className="template-frame"
                style={{ aspectRatio: Math.max(0.58, Math.min(2.4, template.w / template.h)) }}
              >
                <div style={{ inset: `${template.safe || 10}%` }}>
                  <span>SAFE</span>
                </div>
                <i />
                <b>{template.ratio}</b>
              </div>
            </div>
            <div className="template-card-body">
              <div className="template-card-heading">
                <div>
                  <span>CUSTOM FORMAT</span>
                  <h3>{template.name}</h3>
                </div>
                <button aria-label={`More options for ${template.name}`}>
                  <Icon name="dots" />
                </button>
              </div>
              <code>
                {template.w} × {template.h} PX · {template.ratio}
              </code>
              <div className="template-rule">
                <Icon name="frame" size={14} />
                <p>{template.rule || 'Standard subject protection and balanced composition.'}</p>
              </div>
              <div className="template-meta">
                <span>
                  <i /> {template.safe || 10}% safe margin
                </span>
                <span>Ready to use</span>
              </div>
            </div>
            <footer>
              <button className="delete-template" onClick={() => onDelete(template.id)}>
                Delete
              </button>
              <button className="use-template" onClick={() => onUse(template.id)}>
                Use template
              </button>
            </footer>
          </article>
        ))}
        <button className="new-template-card" onClick={onCreate}>
          <span>
            <Icon name="plus" size={20} />
          </span>
          <strong>Create a new template</strong>
          <small>Set dimensions, safe zones, and an AI rule</small>
        </button>
      </div>
    </main>
  )
}

function Settings({
  displayName,
  openRouterKeyConfigured,
  openRouterKeyHint,
  imageModel,
  onNameChange,
}: {
  displayName: string
  openRouterKeyConfigured: boolean
  openRouterKeyHint?: string
  imageModel?: string
  onNameChange: (name: string) => void
}) {
  const initialState: SettingsActionState = { status: 'idle' }
  const [state, action, pending] = useActionState(saveSettings, initialState)
  const [removeState, removeAction, removing] = useActionState(removeApiKey, initialState)
  const openRouterConfigured =
    removeState.openRouterKeyConfigured === false
      ? false
      : (state.openRouterKeyConfigured ?? openRouterKeyConfigured)
  const openRouterHint = state.openRouterKeyHint ?? openRouterKeyHint
  const configuredModel = state.imageModel ?? imageModel
  const configured = openRouterConfigured && Boolean(configuredModel)
  const feedback = removeState.status !== 'idle' ? removeState : state

  useEffect(() => {
    if (state.status === 'success' && state.displayName) onNameChange(state.displayName)
  }, [state, onNameChange])

  return (
    <main className="main settings-main">
      <header className="page-header settings-header">
        <div>
          <h1>Account settings</h1>
          <p>Manage your profile and the AI provider used to generate new creative assets.</p>
        </div>
      </header>

      <form action={action} className="settings-layout">
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">
              <Icon name="settings" size={18} />
            </div>
            <div>
              <h2>Profile</h2>
              <p>This name appears in your workspace and account menu.</p>
            </div>
          </div>
          <div className="settings-fields">
            <label>
              <span>Display name</span>
              <input
                name="displayName"
                defaultValue={state.displayName || displayName}
                minLength={2}
                maxLength={50}
                autoComplete="name"
                required
              />
              <small>Between 2 and 50 characters.</small>
            </label>
          </div>
        </section>

        <section className="settings-card api-settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon api-icon">
              <span>AI</span>
            </div>
            <div>
              <h2>Image generation API</h2>
              <p>Connect OpenRouter and choose an image-capable model for adaptive generation.</p>
            </div>
            <span className={`connection-badge ${configured ? 'connected' : ''}`}>
              <i /> {configured ? 'PIPELINE READY' : 'SETUP REQUIRED'}
            </span>
          </div>

          <div className="provider-credentials">
            <div className="provider-credential">
              <div className="provider-card">
                <div className="provider-logo">OR</div>
                <div>
                  <strong>OpenRouter</strong>
                  <small>Configurable multimodal image generation</small>
                </div>
                <span className={configured ? 'provider-connected' : ''}>
                  {configured ? 'READY' : 'SETUP REQUIRED'}
                </span>
              </div>
              <div className="settings-fields">
                <label>
                  <span>
                    {openRouterConfigured ? 'Replace OpenRouter API key' : 'OpenRouter API key'}
                  </span>
                  <div className="secret-input">
                    <input
                      name="openRouterApiKey"
                      type="password"
                      placeholder={
                        openRouterConfigured && openRouterHint
                          ? `Configured ····${openRouterHint}`
                          : 'sk-or-v1-••••••••••••'
                      }
                      autoComplete="new-password"
                      minLength={20}
                      maxLength={512}
                    />
                    <span>
                      <Icon name="check" size={13} />
                      SERVER ONLY
                    </span>
                  </div>
                  <small>
                    Created in OpenRouter Settings → Keys and used only by server actions.
                  </small>
                </label>
                <label className="model-id-field">
                  <span>Image model ID</span>
                  <input
                    name="imageModel"
                    type="text"
                    list="openrouter-image-models"
                    defaultValue={configuredModel}
                    placeholder="provider/image-model"
                    autoComplete="off"
                    maxLength={160}
                  />
                  <datalist id="openrouter-image-models">
                    <option value="google/gemini-2.5-flash-image">Gemini 2.5 Flash Image</option>
                    <option value="google/gemini-3.1-flash-image">Gemini 3.1 Flash Image</option>
                    <option value="google/gemini-3-pro-image">Gemini 3 Pro Image</option>
                    <option value="openai/gpt-5-image-mini">GPT-5 Image Mini</option>
                    <option value="openai/gpt-5-image">GPT-5 Image</option>
                  </datalist>
                  <small>
                    Defaults to Gemini 2.5 Flash Image. Text-only models are rejected automatically.
                  </small>
                </label>
              </div>
              {openRouterConfigured && (
                <div className="remove-key-row">
                  <div>
                    <strong>OpenRouter key</strong>
                    <code>•••• •••• •••• {openRouterHint}</code>
                  </div>
                  <button
                    name="removeProvider"
                    value="openrouter"
                    formAction={removeAction}
                    disabled={removing}
                  >
                    {removing ? 'Removing…' : 'Remove key'}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="security-note">
            <span>
              <Icon name="check" size={13} />
            </span>
            <div>
              <strong>Private by design</strong>
              <p>
                Your key is stored in a Secure, HttpOnly cookie and is only read by server actions.
                The selected model is validated at generation time and must return an image.
              </p>
            </div>
          </div>
        </section>

        <div className="settings-savebar">
          <div>
            {feedback.status !== 'idle' && (
              <span className={feedback.status}>
                <i />
                {feedback.message}
              </span>
            )}
          </div>
          <button type="submit" disabled={pending}>
            {pending ? 'Saving securely…' : 'Save settings'}
          </button>
        </div>
      </form>
    </main>
  )
}

function ApiKeyRequiredModal({ onClose, onSetup }: { onClose: () => void; onSetup: () => void }) {
  return (
    <div
      className="modal-backdrop api-key-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="api-key-required-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="api-key-title"
      >
        <button className="api-key-modal-close" onClick={onClose} aria-label="Close">
          <Icon name="close" size={17} />
        </button>
        <div className="api-key-modal-icon">
          <Icon name="settings" size={22} />
          <i />
        </div>
        <span className="api-key-modal-kicker">SETUP REQUIRED</span>
        <h2 id="api-key-title">API key not connected</h2>
        <p>
          Connect your image generation API key before creating adaptive formats. Your key stays
          server-side and can be removed at any time.
        </p>
        <div className="api-key-status-row">
          <div className="provider-logo">OR</div>
          <div>
            <strong>OpenRouter image model</strong>
            <small>API key and compatible model ID required</small>
          </div>
          <span>
            <i /> NOT CONNECTED
          </span>
        </div>
        <footer>
          <button onClick={onClose}>Not now</button>
          <button className="setup-api-key-button" onClick={onSetup}>
            Set up API key
          </button>
        </footer>
      </div>
    </div>
  )
}

function CustomModal({ onClose, onSave }: { onClose: () => void; onSave: (s: Size) => void }) {
  const [name, setName] = useState('TikTok Spark Ad')
  const [w, setW] = useState(1080)
  const [h, setH] = useState(1920)
  const [margin, setMargin] = useState(12)
  const [rule, setRule] = useState('')
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal">
        <header>
          <div>
            <h2>Create Custom Template</h2>
            <p>Define the canvas and teach AI where to keep key elements.</p>
          </div>
          <button onClick={onClose}>
            <Icon name="close" />
          </button>
        </header>
        <div className="modal-body">
          <div className="modal-fields">
            <label>
              Preset name
              <input value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <div className="dimension-row">
              <label>
                Width{' '}
                <div>
                  <input type="number" value={w} onChange={(e) => setW(+e.target.value)} />
                  <span>PX</span>
                </div>
              </label>
              <b>×</b>
              <label>
                Height{' '}
                <div>
                  <input type="number" value={h} onChange={(e) => setH(+e.target.value)} />
                  <span>PX</span>
                </div>
              </label>
            </div>
            <label>
              Safe-zone margin <span className="label-value">{margin}%</span>
              <input
                className="margin-range"
                type="range"
                min="0"
                max="30"
                value={margin}
                onChange={(e) => setMargin(+e.target.value)}
              />
            </label>
            <label>
              Custom AI rule <span className="optional">OPTIONAL</span>
              <textarea
                value={rule}
                onChange={(e) => setRule(e.target.value)}
                placeholder="e.g. Never place copy in the bottom 20%..."
              />
            </label>
          </div>
          <div className="safe-preview">
            <span>LIVE PREVIEW</span>
            <div
              className="preview-frame"
              style={{ aspectRatio: `${Math.max(0.6, Math.min(1.6, w / h))}` }}
            >
              <div style={{ inset: `${margin}%` }}>
                <span>SAFE AREA</span>
              </div>
              <i />
              <i />
              <i />
            </div>
            <code>
              {w} × {h} PX · {(w / h).toFixed(2)}:1
            </code>
          </div>
        </div>
        <footer>
          <button onClick={onClose}>Cancel</button>
          <button
            className="save-template"
            onClick={() =>
              onSave({
                id: `custom-${Date.now()}`,
                name,
                platform: 'Custom',
                w,
                h,
                ratio: `${(w / h).toFixed(2)}:1`,
                group: 'Custom Sizes',
                custom: true,
                safe: margin,
                rule: rule || 'Protect the subject and keep all key content inside the safe area.',
              })
            }
          >
            Save custom format
          </button>
        </footer>
      </div>
    </div>
  )
}

export default function App({
  initialDisplayName,
  initialOpenRouterKeyConfigured,
  initialOpenRouterKeyHint,
  initialImageModel,
}: {
  initialDisplayName: string
  initialOpenRouterKeyConfigured: boolean
  initialOpenRouterKeyHint?: string
  initialImageModel?: string
}) {
  const [view, setView] = useState<View>('create')
  const [displayName, setDisplayName] = useState(initialDisplayName)
  const [masters, setMasters] = useState<MasterCreative[]>([])
  const [generatedImages, setGeneratedImages] = useState<Record<string, string>>({})
  const [sizes, setSizes] = useState<Size[]>([...baseSizes, ...starterTemplates])
  const [selected, setSelected] = useState<Set<string>>(defaultSelected)
  const [progress, setProgress] = useState(0)
  const [modal, setModal] = useState(false)
  const [apiKeyModal, setApiKeyModal] = useState(false)
  const [toast, setToast] = useState('')
  const [sidebarExpanded, setSidebarExpanded] = useState(false)

  const selectedSizes = useMemo(() => sizes.filter((s) => selected.has(s.id)), [sizes, selected])
  useEffect(() => {
    if (view !== 'generating') return
    const timer = window.setInterval(() => {
      setProgress((current) => Math.min(92, current + Math.max(0.35, (92 - current) * 0.025)))
    }, 180)
    return () => window.clearInterval(timer)
  }, [view])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2800)
    return () => clearTimeout(t)
  }, [toast])

  const addMasters = (files: File[]) => {
    const supported = files.filter(
      (file) =>
        ['image/png', 'image/jpeg', 'image/webp'].includes(file.type) &&
        file.size <= 10 * 1024 * 1024,
    )
    const available = Math.max(0, 4 - masters.length)
    const accepted = supported.slice(0, available)
    if (accepted.length < files.length) {
      setToast('Up to 4 PNG, JPG, or WEBP files under 10 MB each are supported')
    }
    if (!accepted.length) return
    setMasters((current) => [
      ...current,
      ...accepted.map((file) => ({
        id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
        name: file.name,
        url: URL.createObjectURL(file),
        file,
      })),
    ])
    setGeneratedImages({})
  }
  const removeMaster = (id: string) => {
    setMasters((current) => {
      const removed = current.find((master) => master.id === id)
      if (removed?.file) URL.revokeObjectURL(removed.url)
      return current.filter((master) => master.id !== id)
    })
    setGeneratedImages({})
  }
  const navigate = (v: View) => setView(v)
  const beginGeneration = async () => {
    const access = await verifyGenerationAccess()
    if (!access.success) {
      setApiKeyModal(true)
      return
    }
    const request = new FormData()
    request.set(
      'sizes',
      JSON.stringify(
        selectedSizes.map(({ id, name, platform, w, h, ratio, safe, rule }) => ({
          id,
          name,
          platform,
          w,
          h,
          ratio,
          safe,
          rule,
        })),
      ),
    )
    masters.forEach((master) => {
      if (master.file) request.append('masters', master.file)
    })
    setProgress(0)
    setView('generating')
    const result = await generateAdaptiveCreatives(request)
    if (!result.success) {
      if (result.message.toLowerCase().includes('key')) {
        setApiKeyModal(true)
        setView('create')
      } else {
        setToast(result.message)
        setView('create')
      }
      return
    }
    setGeneratedImages(
      Object.fromEntries(
        result.outputs.map((output: GeneratedCreative) => [output.id, output.image]),
      ),
    )
    setProgress(100)
    window.setTimeout(() => setView('review'), 350)
  }
  return (
    <div className={`app-shell ${sidebarExpanded ? 'sidebar-expanded' : ''}`}>
      <Rail
        view={view}
        onNavigate={navigate}
        expanded={sidebarExpanded}
        onToggleExpanded={() => setSidebarExpanded((value) => !value)}
        displayName={displayName}
      />
      {view === 'create' && (
        <CreateStudio
          sizes={sizes}
          selected={selected}
          masters={masters}
          onAddMasters={addMasters}
          onRemoveMaster={removeMaster}
          onToggle={(id) =>
            setSelected((prev) => {
              const n = new Set(prev)
              n.has(id) ? n.delete(id) : n.add(id)
              return n
            })
          }
          onSelectAll={() => setSelected(new Set(sizes.map((s) => s.id)))}
          onClear={() => setSelected(new Set())}
          onCustom={() => setModal(true)}
          onGenerate={beginGeneration}
        />
      )}
      {view === 'generating' && (
        <Generating
          progress={progress}
          image={masters[0]?.url || SAMPLE}
          count={masters.length * selectedSizes.length}
          onSkip={() => setView('review')}
        />
      )}
      {view === 'review' && (
        <Review
          sizes={selectedSizes.length ? selectedSizes : baseSizes.slice(0, 6)}
          masters={masters}
          generatedImages={generatedImages}
          onBack={() => setView('create')}
          onToast={setToast}
        />
      )}
      {view === 'history' && (
        <History
          onOpen={(img, name) => {
            setMasters([{ id: `history-${name}`, name, url: img }])
            setGeneratedImages({})
            setView('review')
          }}
          onToast={setToast}
        />
      )}
      {view === 'templates' && (
        <Templates
          templates={sizes.filter((size) => size.custom)}
          onCreate={() => setModal(true)}
          onUse={(id) => {
            setSelected((previous) => new Set([...previous, id]))
            setView('create')
            setToast('Template added to your target formats')
          }}
          onDelete={(id) => {
            setSizes((previous) => previous.filter((size) => size.id !== id))
            setSelected((previous) => {
              const next = new Set(previous)
              next.delete(id)
              return next
            })
            setToast('Custom template removed')
          }}
        />
      )}
      {view === 'settings' && (
        <Settings
          displayName={displayName}
          openRouterKeyConfigured={initialOpenRouterKeyConfigured}
          openRouterKeyHint={initialOpenRouterKeyHint}
          imageModel={initialImageModel}
          onNameChange={setDisplayName}
        />
      )}
      {modal && (
        <CustomModal
          onClose={() => setModal(false)}
          onSave={(s) => {
            setSizes((prev) => [...prev, s])
            setSelected((prev) => new Set([...prev, s.id]))
            setModal(false)
            setView(view === 'templates' ? 'templates' : 'create')
            setToast('Custom template saved')
          }}
        />
      )}
      {apiKeyModal && (
        <ApiKeyRequiredModal
          onClose={() => setApiKeyModal(false)}
          onSetup={() => {
            setApiKeyModal(false)
            setView('settings')
          }}
        />
      )}
      {toast && (
        <div className="toast">
          <span>
            <Icon name="check" size={14} />
          </span>
          <div>
            <strong>Action complete</strong>
            <small>{toast}</small>
          </div>
          <button onClick={() => setToast('')}>
            <Icon name="close" size={15} />
          </button>
        </div>
      )}
    </div>
  )
}
