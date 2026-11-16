import { useEffect, useMemo, useRef, useState } from "react";

type View = "create" | "generating" | "review" | "history";
type Size = {
  id: string;
  name: string;
  platform: string;
  w: number;
  h: number;
  ratio: string;
  group: string;
  custom?: boolean;
};

const SAMPLE =
  "https://images.unsplash.com/photo-1727060663194-1252cc195b69?auto=format&fit=crop&w=1600&q=90";
const ALT_IMAGES = [
  "https://images.unsplash.com/photo-1623143445418-40c192fa3d11?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1621770522934-bfcc3b284df7?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1618331918611-9ccb28339904?auto=format&fit=crop&w=1000&q=85",
];

const baseSizes: Size[] = [
  {
    id: "ig-square",
    name: "Feed Square",
    platform: "Instagram",
    w: 1080,
    h: 1080,
    ratio: "1:1",
    group: "Instagram & Meta",
  },
  {
    id: "ig-portrait",
    name: "Feed Portrait",
    platform: "Instagram",
    w: 1080,
    h: 1350,
    ratio: "4:5",
    group: "Instagram & Meta",
  },
  {
    id: "ig-story",
    name: "Stories & Reels",
    platform: "Instagram",
    w: 1080,
    h: 1920,
    ratio: "9:16",
    group: "Instagram & Meta",
  },
  {
    id: "ig-landscape",
    name: "Carousel Landscape",
    platform: "Meta",
    w: 1080,
    h: 566,
    ratio: "1.91:1",
    group: "Instagram & Meta",
  },
  {
    id: "li-image",
    name: "Single Image",
    platform: "LinkedIn",
    w: 1200,
    h: 627,
    ratio: "1.91:1",
    group: "LinkedIn & X",
  },
  {
    id: "li-square",
    name: "Square Post",
    platform: "LinkedIn",
    w: 1200,
    h: 1200,
    ratio: "1:1",
    group: "LinkedIn & X",
  },
  {
    id: "x-post",
    name: "Post Image",
    platform: "X / Twitter",
    w: 1600,
    h: 900,
    ratio: "16:9",
    group: "LinkedIn & X",
  },
  {
    id: "yt-thumb",
    name: "YouTube Thumbnail",
    platform: "YouTube",
    w: 1920,
    h: 1080,
    ratio: "16:9",
    group: "YouTube & Web Display",
  },
  {
    id: "web-hero",
    name: "Website Hero",
    platform: "Web Display",
    w: 1920,
    h: 600,
    ratio: "3.2:1",
    group: "YouTube & Web Display",
  },
];

const defaultSelected = new Set([
  "ig-square",
  "ig-portrait",
  "ig-story",
  "li-image",
  "x-post",
  "yt-thumb",
]);

const historyRuns = [
  {
    id: 42,
    name: "Glow&Me Serum Campaign",
    file: "glow-me_master_v8.png",
    date: "Today • 11:42 AM",
    count: 6,
    image: SAMPLE,
    platforms: ["Instagram", "LinkedIn"],
  },
  {
    id: 41,
    name: "Serein Night Essentials",
    file: "serein_night_launch.jpg",
    date: "Nov 16, 2026 • 5:15 PM",
    count: 8,
    image: ALT_IMAGES[0],
    platforms: ["Instagram"],
  },
  {
    id: 40,
    name: "Botanica Drop 02",
    file: "botanica_editorial.webp",
    date: "Nov 14, 2026 • 2:08 PM",
    count: 4,
    image: ALT_IMAGES[1],
    platforms: ["LinkedIn"],
  },
  {
    id: 39,
    name: "Mono / Skin Retargeting",
    file: "mono_skin_master.png",
    date: "Nov 11, 2026 • 9:32 AM",
    count: 12,
    image: ALT_IMAGES[2],
    platforms: ["Instagram", "LinkedIn"],
  },
];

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
  };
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
  );
}

function Rail({
  view,
  onNavigate,
  onCustom,
}: {
  view: View;
  onNavigate: (v: View) => void;
  onCustom: () => void;
}) {
  return (
    <aside className="rail">
      <div className="rail-brand">
        <button className="monogram" onClick={() => onNavigate("create")} aria-label="Reshape home">
          <span>R</span>
        </button>
        <span className="brand-pulse" />
      </div>
      <nav>
        <span className="rail-section-label">WORKSPACE</span>
        <button
          className={
            view === "create" || view === "generating" || view === "review" ? "active" : ""
          }
          onClick={() => onNavigate("create")}
          data-label="Create studio"
          aria-label="Create studio"
        >
          <Icon name="create" />
        </button>
        <button
          className={view === "history" ? "active" : ""}
          onClick={() => onNavigate("history")}
          data-label="History archive"
          aria-label="History archive"
        >
          <Icon name="history" />
        </button>
        <span className="rail-divider" />
        <button onClick={onCustom} data-label="Custom templates" aria-label="Custom templates">
          <Icon name="frame" />
        </button>
      </nav>
      <div className="rail-bottom">
        <button className="plan-badge" data-label="Unlimited Pro" aria-label="Unlimited Pro plan">
          <span>∞</span>
        </button>
        <button className="avatar" data-label="Account settings" aria-label="Account settings">
          AM
          <i />
        </button>
      </div>
    </aside>
  );
}

function RatioShape({ item }: { item: Size }) {
  const max = 36;
  const ratio = item.w / item.h;
  const width = ratio >= 1 ? max : Math.max(15, max * ratio);
  const height = ratio >= 1 ? Math.max(13, max / ratio) : max;
  return (
    <div className="ratio-stage">
      <div className="ratio-shape" style={{ width, height }}>
        <span />
      </div>
    </div>
  );
}

function SizeCard({
  item,
  selected,
  onToggle,
}: {
  item: Size;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button className={`size-card ${selected ? "selected" : ""}`} onClick={onToggle}>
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
  );
}

function CreateStudio({
  sizes,
  selected,
  loaded,
  image,
  onLoad,
  onToggle,
  onSelectAll,
  onClear,
  onCustom,
  onGenerate,
}: {
  sizes: Size[];
  selected: Set<string>;
  loaded: boolean;
  image: string;
  onLoad: (url?: string, name?: string) => void;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onClear: () => void;
  onCustom: () => void;
  onGenerate: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const groups = [...new Set(sizes.map((s) => s.group))];
  const handleFile = (files: FileList | null) => {
    const file = files?.[0];
    if (file) onLoad(URL.createObjectURL(file), file.name);
  };
  return (
    <main className="main create-main">
      <header className="page-header">
        <div>
          <div className="eyebrow">
            <span /> Adaptive Creative Studio
          </div>
          <h1>One master. Every format.</h1>
          <p>AI-powered resizing that protects what matters and expands what’s possible.</p>
        </div>
        <div className="ghost-btn">
          <span className="status-dot" /> System ready <Icon name="dots" />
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
        {!loaded ? (
          <div
            className="dropzone"
            onClick={() => input.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFile(e.dataTransfer.files);
            }}
          >
            <input
              ref={input}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              onChange={(e) => handleFile(e.target.files)}
            />
            <div className="upload-icon">
              <Icon name="upload" size={22} />
            </div>
            <div>
              <strong>Drop single or multiple master creatives here</strong>
              <span>PNG, JPG or WEBP · up to 4K</span>
            </div>
            <div className="drop-actions">
              <button className="browse-btn">Browse files</button>
              <span>or</span>
              <button
                className="sample-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onLoad();
                }}
              >
                <Icon name="create" size={15} /> Load sample D2C ad
              </button>
            </div>
          </div>
        ) : (
          <div className="uploaded-row">
            <article className="master-card">
              <img src={image} alt="Glow and Me serum master creative" />
              <div className="master-info">
                <div className="lock-badge">
                  <span>◆</span> SUBJECT & TYPOGRAPHY PROTECTED
                </div>
                <strong>glow-me_serum_master.png</strong>
                <code>1080 × 1080 px · 3.2 MB</code>
              </div>
              <button className="more-btn">
                <Icon name="dots" />
              </button>
            </article>
            <button className="add-more" onClick={() => input.current?.click()}>
              <Icon name="plus" />
              <span>Add more images</span>
              <small>Batch process</small>
            </button>
            <input
              ref={input}
              type="file"
              accept="image/*"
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
              <code>1</code> Master Creative <b>×</b> <code>{selected.size}</code> Selected Sizes{" "}
              <b>=</b> <em>{selected.size} Outputs</em>
            </strong>
            <small>Estimated generation time · 8 seconds</small>
          </div>
        </div>
        <button
          className="generate-btn"
          disabled={!loaded || selected.size === 0}
          onClick={onGenerate}
        >
          Generate {selected.size} Creatives <span>→</span>
        </button>
      </div>
    </main>
  );
}

function Generating({ progress, onSkip }: { progress: number; onSkip: () => void }) {
  const step = progress < 28 ? 0 : progress < 58 ? 1 : 2;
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
            <img src={SAMPLE} alt="Master serum creative being analyzed" />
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
            Adapting across <em>6</em> canvases
          </h1>
          <p>
            Our creative engine is extending your world while keeping every product detail and word
            pixel-perfect.
          </p>
          <div className="steps">
            {[
              "Analyzing subject boundaries & locking typography",
              "Preserving brand logo & product geometry",
              "Extending studio lighting & background across 6 aspect ratios",
            ].map((text, i) => (
              <div className={`${i < step ? "done" : i === step ? "working" : ""}`} key={text}>
                <span>
                  {i < step ? (
                    <Icon name="check" size={13} />
                  ) : i === step ? (
                    <i className="spinner" />
                  ) : (
                    "·"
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
              {progress < 95 ? "00:0" + Math.max(1, Math.ceil((100 - progress) / 25)) : "00:00"}{" "}
              REMAINING
            </code>
          </div>
          <div className="progress-track">
            <span style={{ width: `${progress}%` }} />
          </div>
          <button className="skip-btn" onClick={onSkip}>
            Skip / View ready <span>→</span>
          </button>
        </div>
      </div>
    </main>
  );
}

function CreativeVisual({ image, safe, split }: { image: string; safe: boolean; split: number }) {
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
      <div className="before-layer" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
        <img src={image} alt="" />
        <span>ORIGINAL</span>
      </div>
      <div className="split-line" style={{ left: `${split}%` }}>
        <button>‹ ›</button>
      </div>
      {safe && (
        <div className="safe-zone">
          <span>SAFE ZONE</span>
        </div>
      )}
    </div>
  );
}

function OutputCard({
  item,
  globalSafe,
  image,
  onToast,
}: {
  item: Size;
  globalSafe: boolean;
  image: string;
  onToast: (s: string) => void;
}) {
  const [safe, setSafe] = useState(false);
  const [split, setSplit] = useState(48);
  const [regen, setRegen] = useState(false);
  const visualAspect = Math.max(0.72, Math.min(1.78, item.w / item.h));
  return (
    <article className="output-card">
      <header>
        <div>
          <strong>
            {item.platform} {item.name}
          </strong>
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
          className={`output-canvas ${regen ? "regenerating" : ""}`}
          style={{ aspectRatio: visualAspect }}
        >
          <CreativeVisual image={image} safe={safe || globalSafe} split={split} />
          <input
            className="split-input"
            aria-label="Before and after comparison"
            type="range"
            min="8"
            max="92"
            value={split}
            onChange={(e) => setSplit(+e.target.value)}
          />
          {regen && (
            <div className="regen-overlay">
              <i className="spinner" /> Re-rendering
            </div>
          )}
        </div>
      </div>
      <footer>
        <button className={safe ? "on" : ""} onClick={() => setSafe(!safe)}>
          <Icon name="eye" size={15} /> Safe zone
        </button>
        <div>
          <button
            onClick={() => {
              setRegen(true);
              setTimeout(() => {
                setRegen(false);
                onToast(`${item.name} regenerated`);
              }, 900);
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
  );
}

function Review({
  sizes,
  image,
  run,
  onBack,
  onToast,
}: {
  sizes: Size[];
  image: string;
  run: number;
  onBack: () => void;
  onToast: (s: string) => void;
}) {
  const [safe, setSafe] = useState(false);
  return (
    <main className="main review-main">
      <header className="review-header">
        <div className="review-title">
          <button onClick={onBack}>
            <Icon name="back" />
          </button>
          <div>
            <div className="eyebrow">
              BATCH #{String(run).padStart(3, "0")} <i /> JUST NOW
            </div>
            <h1>
              {run === 42 ? "Glow&Me Serum Campaign" : historyRuns.find((r) => r.id === run)?.name}
            </h1>
          </div>
        </div>
        <div className="review-actions">
          <label>
            Show safe-zone guides{" "}
            <button className={`switch ${safe ? "on" : ""}`} onClick={() => setSafe(!safe)}>
              <span />
            </button>
          </label>
          <button
            className="download-all"
            onClick={() => onToast("Batch export ready — Glow&Me_Creatives.zip")}
          >
            <Icon name="download" /> Download all <span>.ZIP · 18.4 MB</span>
          </button>
        </div>
      </header>
      <div className="review-summary">
        <div>
          <span className="ready">
            <i /> ALL OUTPUTS READY
          </span>
          <strong>{sizes.length} creatives generated</strong>
          <p>Inspect comparisons, toggle safe zones, or export the complete size pack.</p>
        </div>
        <div className="summary-stats">
          <span>
            <strong>{sizes.length}</strong> FORMATS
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
        {sizes.map((s, i) => (
          <OutputCard
            key={s.id}
            item={s}
            image={i % 3 === 2 ? ALT_IMAGES[0] : image}
            globalSafe={safe}
            onToast={onToast}
          />
        ))}
      </div>
    </main>
  );
}

function History({
  onOpen,
  onToast,
}: {
  onOpen: (id: number, image: string) => void;
  onToast: (s: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All Runs");
  const filtered = historyRuns.filter(
    (r) =>
      (r.name + r.file).toLowerCase().includes(query.toLowerCase()) &&
      (filter === "All Runs" || filter === "Batch Runs" || r.platforms.includes(filter)),
  );
  return (
    <main className="main history-main">
      <header className="page-header history-header">
        <div>
          <div className="eyebrow">
            <span /> Creative archive
          </div>
          <h1>Generation history</h1>
          <p>Return to any campaign, inspect its outputs, or re-download the pack.</p>
        </div>
        <div className="archive-count">
          <strong>42</strong>
          <span>
            RUNS
            <br />
            THIS MONTH
          </span>
        </div>
      </header>
      <div className="filter-bar">
        <label>
          <Icon name="search" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by campaign or filename..."
          />
        </label>
        <div>
          {["All Runs", "Instagram", "LinkedIn", "Batch Runs"].map((f) => (
            <button className={filter === f ? "active" : ""} onClick={() => setFilter(f)} key={f}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="history-list">
        <div className="list-head">
          <span>MASTER INPUT</span>
          <span>GENERATED FORMATS</span>
          <span>ACTIONS</span>
        </div>
        {filtered.map((run) => (
          <article className="history-row" key={run.id}>
            <div className="history-source">
              <img src={run.image} alt="" />
              <div>
                <span className="batch-id">BATCH #{String(run.id).padStart(3, "0")}</span>
                <strong>{run.name}</strong>
                <code>{run.file}</code>
                <small>{run.date}</small>
              </div>
            </div>
            <div className="mini-outputs">
              <div className="mini-strip">
                {["1:1", "4:5", "9:16", "16:9"].map((r, i) => (
                  <div key={r} style={{ aspectRatio: r.replace(":", "/") }}>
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
              <button className="open-review" onClick={() => onOpen(run.id, run.image)}>
                Open in review <span>→</span>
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
      </div>
    </main>
  );
}

function CustomModal({ onClose, onSave }: { onClose: () => void; onSave: (s: Size) => void }) {
  const [name, setName] = useState("TikTok Spark Ad");
  const [w, setW] = useState(1080);
  const [h, setH] = useState(1920);
  const [margin, setMargin] = useState(12);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <header>
          <div>
            <span className="modal-kicker">CUSTOM TEMPLATE</span>
            <h2>Build a format</h2>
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
                Width{" "}
                <div>
                  <input type="number" value={w} onChange={(e) => setW(+e.target.value)} />
                  <span>PX</span>
                </div>
              </label>
              <b>×</b>
              <label>
                Height{" "}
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
              <textarea placeholder="e.g. Never place copy in the bottom 20%..." />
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
                platform: "Custom",
                w,
                h,
                ratio: `${(w / h).toFixed(2)}:1`,
                group: "Custom Sizes",
                custom: true,
              })
            }
          >
            Save custom format <span>→</span>
          </button>
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState<View>("create");
  const [loaded, setLoaded] = useState(false);
  const [image, setImage] = useState(SAMPLE);
  const [sizes, setSizes] = useState<Size[]>(baseSizes);
  const [selected, setSelected] = useState<Set<string>>(defaultSelected);
  const [progress, setProgress] = useState(0);
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState("");
  const [run, setRun] = useState(42);

  const selectedSizes = useMemo(() => sizes.filter((s) => selected.has(s.id)), [sizes, selected]);
  useEffect(() => {
    if (view !== "generating") return;
    setProgress(0);
    const started = Date.now();
    const timer = window.setInterval(() => {
      const p = Math.min(100, ((Date.now() - started) / 2500) * 100);
      setProgress(p);
      if (p >= 100) {
        window.clearInterval(timer);
        window.setTimeout(() => setView("review"), 250);
      }
    }, 40);
    return () => window.clearInterval(timer);
  }, [view]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const load = (url = SAMPLE, _name?: string) => {
    setImage(url);
    setLoaded(true);
  };
  const navigate = (v: View) => setView(v);
  return (
    <div className="app-shell">
      <Rail view={view} onNavigate={navigate} onCustom={() => setModal(true)} />
      {view === "create" && (
        <CreateStudio
          sizes={sizes}
          selected={selected}
          loaded={loaded}
          image={image}
          onLoad={load}
          onToggle={(id) =>
            setSelected((prev) => {
              const n = new Set(prev);
              n.has(id) ? n.delete(id) : n.add(id);
              return n;
            })
          }
          onSelectAll={() => setSelected(new Set(sizes.map((s) => s.id)))}
          onClear={() => setSelected(new Set())}
          onCustom={() => setModal(true)}
          onGenerate={() => setView("generating")}
        />
      )}
      {view === "generating" && <Generating progress={progress} onSkip={() => setView("review")} />}
      {view === "review" && (
        <Review
          sizes={selectedSizes.length ? selectedSizes : baseSizes.slice(0, 6)}
          image={image}
          run={run}
          onBack={() => setView("create")}
          onToast={setToast}
        />
      )}
      {view === "history" && (
        <History
          onOpen={(id, img) => {
            setRun(id);
            setImage(img);
            setView("review");
          }}
          onToast={setToast}
        />
      )}
      {modal && (
        <CustomModal
          onClose={() => setModal(false)}
          onSave={(s) => {
            setSizes((prev) => [...prev, s]);
            setSelected((prev) => new Set([...prev, s.id]));
            setModal(false);
            setView("create");
            setToast("Custom format added to your studio");
          }}
        />
      )}
      {toast && (
        <div className="toast">
          <span>
            <Icon name="check" size={14} />
          </span>
          <div>
            <strong>Export complete</strong>
            <small>{toast}</small>
          </div>
          <button onClick={() => setToast("")}>
            <Icon name="close" size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
