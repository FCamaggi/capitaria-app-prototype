// Shared app primitives: icons, buttons, top bar, rows, segmented control, tracker, bottom sheet.
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react'
import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from './store'

const ICONS = {
  back: <path d="M15 5l-7 7 7 7" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  home: <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z" />,
  trade: <path d="M4 17l5-5 4 4 7-8M15 8h5v5" />,
  chat: <path d="M5 5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-4 3v-3H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" />
    </>
  ),
  shield: <path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  chevron: <path d="M9 5l7 7-7 7" />,
  bell: <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5h4" />,
  id: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="11" r="2.2" />
      <path d="M6 16c.8-1.5 1.8-2.2 3-2.2s2.2.7 3 2.2M14.5 10h4M14.5 13.5h3" />
    </>
  ),
  bank: <path d="M3 9.5L12 4l9 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" />,
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
    </>
  ),
  journal: <path d="M6 4h11a1 1 0 0 1 1 1v15H7a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1zM5 17a2 2 0 0 1 2-2h11M9 8h5" />,
  arrowOut: <path d="M12 19V5M6 11l6-6 6 6" />,
  arrowIn: <path d="M12 5v14M6 13l6 6 6-6" />,
  send: <path d="M5 12h13M13 6l6 6-6 6" />,
  person: (
    <>
      <circle cx="12" cy="7.5" r="3.5" />
      <path d="M5 21v-1.5A5.5 5.5 0 0 1 10.5 14h3a5.5 5.5 0 0 1 5.5 5.5V21" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8v.01" />
    </>
  ),
  gift: <path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-1.5-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3.5-2-5 1" />,
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  guide: <path d="M4 6h16M4 12h16M4 18h10" />,
} as const

export type IconName = keyof typeof ICONS

export function Icon({ name, size = 22, label }: { name: IconName; size?: number; label?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {ICONS[name]}
    </svg>
  )
}

export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--night-2)" />
      <path d="M16 5l4.5 11h-9z" fill="var(--accent)" />
      <path d="M11.5 16h9L16 27z" fill="var(--night-ink)" opacity=".85" />
    </svg>
  )
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

export function Button({
  variant = 'primary',
  block = false,
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; block?: boolean }) {
  return (
    <button className={`btn btn-${variant}${block ? ' btn-block' : ''} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export function TopBar({ title, action }: { title: string; action?: ReactNode }) {
  const { dispatch } = useStore()
  return (
    <header className="topbar">
      <button className="icon-btn" onClick={() => dispatch({ type: 'back' })} aria-label="Volver">
        <Icon name="back" />
      </button>
      <h1 className="topbar-title">{title}</h1>
      <div className="topbar-action">{action}</div>
    </header>
  )
}

export function Row({ label, value, strong, tone }: { label: ReactNode; value: ReactNode; strong?: boolean; tone?: 'gain' | 'loss' | 'warn' }) {
  return (
    <div className={`row${strong ? ' row-strong' : ''}`}>
      <span className="row-label">{label}</span>
      <span className={`row-value${tone ? ` tone-${tone}` : ''}`}>{value}</span>
    </div>
  )
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={o.value === value}
          className={`segmented-item${o.value === value ? ' is-on' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.value === value && (
            <motion.span layoutId={`seg-${label}`} className="segmented-thumb" transition={{ type: 'spring', duration: 0.3, bounce: 0.15 }} />
          )}
          <span className="segmented-label">{o.label}</span>
        </button>
      ))}
    </div>
  )
}

export interface TrackStep {
  title: string
  detail?: string
  state: 'done' | 'current' | 'todo'
}

export function Tracker({ steps }: { steps: TrackStep[] }) {
  return (
    <ol className="tracker">
      {steps.map((s) => (
        <li key={s.title} className={`tracker-step is-${s.state}`}>
          <span className="tracker-dot" aria-hidden="true">
            {s.state === 'done' && <Icon name="check" size={14} />}
          </span>
          <div>
            <div className="tracker-title">{s.title}</div>
            {s.detail && <div className="tracker-detail">{s.detail}</div>}
          </div>
          <span className="sr-only">{s.state === 'done' ? 'listo' : s.state === 'current' ? 'en curso' : 'pendiente'}</span>
        </li>
      ))}
    </ol>
  )
}

/** Bottom sheet with drag-to-dismiss, in the spirit of Vaul. Rendered inside the phone frame. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const controls = useDragControls()
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 600) onClose()
  }
  const host = typeof document !== 'undefined' ? document.getElementById('phone-overlay') : null
  if (!host) return null
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="sheet-layer">
          <motion.div
            className="sheet-scrim"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
          <motion.div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}
            drag="y"
            dragControls={controls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.6 }}
            onDragEnd={onDragEnd}
          >
            <div className="sheet-handle-zone" onPointerDown={(e) => controls.start(e)}>
              <span className="sheet-handle" />
            </div>
            <div className="sheet-head">
              <h2 className="sheet-title">{title}</h2>
              <button className="icon-btn" onClick={onClose} aria-label="Cerrar">
                <Icon name="close" size={20} />
              </button>
            </div>
            <div className="sheet-body">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    host,
  )
}

export function SimTag({ children = 'Simulado' }: { children?: ReactNode }) {
  return <span className="sim-tag">{children}</span>
}
