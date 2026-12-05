// Shared app primitives: icons (lucide), avatar, instrument badges, animated numbers, skeletons,
// alert cards, success check, buttons, top bar, rows, segmented control, tracker and bottom sheet.
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  BookOpen,
  Bell,
  Camera,
  ChartColumn,
  ChartLine,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock,
  Copy,
  ExternalLink,
  Gift,
  House,
  IdCard,
  Info,
  Keyboard,
  Landmark,
  Menu,
  MessageCircle,
  Play,
  RotateCcw,
  ScanFace,
  SendHorizontal,
  ShieldCheck,
  SkipForward,
  Sparkles,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  User,
  X,
  type LucideIcon,
} from 'lucide-react'
import { AnimatePresence, animate, motion, useDragControls, useReducedMotion, type PanInfo } from 'motion/react'
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from './store'

const ICONS = {
  back: ChevronLeft,
  close: X,
  home: House,
  trade: ChartLine,
  chat: MessageCircle,
  user: User,
  shield: ShieldCheck,
  check: Check,
  chevron: ChevronRight,
  chevronDown: ChevronDown,
  bell: Bell,
  id: IdCard,
  bank: Landmark,
  copy: Copy,
  journal: ChartColumn,
  book: BookOpen,
  arrowOut: ArrowUpFromLine,
  arrowIn: ArrowDownToLine,
  send: SendHorizontal,
  person: ScanFace,
  info: Info,
  help: CircleHelp,
  gift: Gift,
  guide: Menu,
  alert: TriangleAlert,
  clock: Clock,
  camera: Camera,
  external: ExternalLink,
  up: TrendingUp,
  down: TrendingDown,
  play: Play,
  next: SkipForward,
  reset: RotateCcw,
  sparkles: Sparkles,
  keyboard: Keyboard,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof ICONS

export function Icon({ name, size = 22, label, strokeWidth = 1.75 }: { name: IconName; size?: number; label?: string; strokeWidth?: number }) {
  const Glyph = ICONS[name]
  return <Glyph size={size} strokeWidth={strokeWidth} aria-label={label} aria-hidden={label ? undefined : true} role={label ? 'img' : undefined} />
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

/** Illustrated avatar for the fictional executive: initials on a tinted disc, never a real person's photo. */
export function Avatar({ size = 36, online = false }: { size?: number; online?: boolean }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">
      <svg viewBox="0 0 40 40" width={size} height={size}>
        <circle cx="20" cy="20" r="20" fill="#2f4a3e" />
        <circle cx="20" cy="16" r="7" fill="#e9c9a8" />
        <path d="M7 36c2.5-7 7-10 13-10s10.5 3 13 10" fill="#a1ffcb" />
        <path d="M12.5 15c0-5 3.5-8 7.5-8s7.5 3 7.5 8c-1.5-2.5-4-4-7.5-4s-6 1.5-7.5 4z" fill="#3b2a20" />
      </svg>
      {online && <span className="avatar-dot" />}
    </span>
  )
}

const BADGES: Record<string, { bg: string; ink: string; label: string }> = {
  'USD/CLP': { bg: '#24384f', ink: '#9cc8ff', label: '$' },
  COBRE: { bg: '#4a2f22', ink: 'var(--copper)', label: 'Cu' },
  'S&P 500': { bg: '#33294a', ink: '#c9b5ff', label: '500' },
}

export function InstrumentBadge({ symbol, size = 36 }: { symbol: string; size?: number }) {
  const b = BADGES[symbol] ?? BADGES['USD/CLP']
  return (
    <span className="badge" style={{ width: size, height: size, background: b.bg, color: b.ink, fontSize: b.label.length > 2 ? size * 0.3 : size * 0.4 }} aria-hidden="true">
      {b.label}
    </span>
  )
}

/**
 * Number that rolls to its new value and flashes gain/loss tint on change.
 * Typing-driven values stay readable because the roll is short (220ms) and tabular.
 */
export function AnimatedNumber({ value, format, flash = false, className = '' }: { value: number; format: (n: number) => string; flash?: boolean; className?: string }) {
  const reduce = useReducedMotion()
  const [display, setDisplay] = useState(value)
  const [tint, setTint] = useState<'up' | 'down' | null>(null)
  const prev = useRef(value)
  useEffect(() => {
    const from = prev.current
    prev.current = value
    if (from === value) return
    if (flash) {
      setTint(value > from ? 'up' : 'down')
      const t = window.setTimeout(() => setTint(null), 450)
      if (reduce) {
        setDisplay(value)
        return () => window.clearTimeout(t)
      }
      const controls = animate(from, value, { duration: 0.22, ease: [0.23, 1, 0.32, 1], onUpdate: setDisplay })
      return () => {
        controls.stop()
        window.clearTimeout(t)
      }
    }
    if (reduce) {
      setDisplay(value)
      return
    }
    const controls = animate(from, value, { duration: 0.22, ease: [0.23, 1, 0.32, 1], onUpdate: setDisplay })
    return () => controls.stop()
  }, [value, flash, reduce])
  return <span className={`num${tint ? ` flash-${tint}` : ''} ${className}`}>{format(display)}</span>
}

export function Skeleton({ width = '100%', height = 16, radius = 8 }: { width?: number | string; height?: number; radius?: number }) {
  return <span className="skeleton" style={{ width, height, borderRadius: radius }} aria-hidden="true" />
}

/** Structured diagnosis: what happened, why, and the way out. */
export function AlertCard({
  tone = 'warn',
  title,
  children,
  actions,
}: {
  tone?: 'warn' | 'loss' | 'info'
  title: string
  children?: ReactNode
  actions?: ReactNode
}) {
  return (
    <motion.div
      className={`alert-card is-${tone}`}
      role={tone === 'loss' ? 'alert' : 'status'}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
    >
      <span className="alert-card-icon">
        <Icon name={tone === 'info' ? 'info' : 'alert'} size={18} />
      </span>
      <div className="alert-card-body">
        <p className="alert-card-title">{title}</p>
        {children && <div className="alert-card-text">{children}</div>}
        {actions && <div className="alert-card-actions">{actions}</div>}
      </div>
    </motion.div>
  )
}

/** Calm success moment: the badge settles and the check draws itself. No confetti. */
export function SuccessCheck({ size = 64 }: { size?: number }) {
  return (
    <motion.span
      className="success-check"
      style={{ width: size, height: size }}
      initial={{ scale: 0.7, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.5} height={size * 0.5} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.26, delay: 0.1, ease: [0.23, 1, 0.32, 1] }} />
      </svg>
    </motion.span>
  )
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

export function Button({
  variant = 'primary',
  block = false,
  loading = false,
  className = '',
  children,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; block?: boolean; loading?: boolean }) {
  return (
    <button className={`btn btn-${variant}${block ? ' btn-block' : ''} ${className}`} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <span className="spinner" aria-hidden="true" /> : null}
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
  size = 'md',
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
  label: string
  size?: 'sm' | 'md'
}) {
  return (
    <div className={`segmented segmented-${size}`} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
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
  state: 'done' | 'current' | 'todo' | 'warn'
}

export function Tracker({ steps }: { steps: TrackStep[] }) {
  return (
    <ol className="tracker">
      {steps.map((s, i) => (
        <motion.li
          key={s.title}
          className={`tracker-step is-${s.state}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: i * 0.04, ease: [0.23, 1, 0.32, 1] }}
        >
          <span className="tracker-dot" aria-hidden="true">
            <AnimatePresence initial={false}>
              {s.state === 'done' && (
                <motion.span key="d" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 26 }}>
                  <Icon name="check" size={14} strokeWidth={2.5} />
                </motion.span>
              )}
              {s.state === 'warn' && <Icon name="clock" size={14} strokeWidth={2.25} />}
            </AnimatePresence>
          </span>
          <div>
            <div className="tracker-title">{s.title}</div>
            {s.detail && <div className="tracker-detail">{s.detail}</div>}
          </div>
          <span className="sr-only">{s.state === 'done' ? 'listo' : s.state === 'current' ? 'en curso' : s.state === 'warn' ? 'con retraso' : 'pendiente'}</span>
        </motion.li>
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
    if (info.offset.y > 110 || info.velocity.y > 600) onClose()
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
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.24 }}
          />
          <motion.div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: '100%' }}
            animate={{ y: 0, transition: { duration: 0.36, ease: [0.32, 0.72, 0, 1] } }}
            exit={{ y: '100%', transition: { duration: 0.24, ease: [0.32, 0.72, 0, 1] } }}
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

/** Staggered entrance for list children, on first mount only. */
export function Stagger({ children, className = '', as = 'div' }: { children: ReactNode[]; className?: string; as?: 'div' | 'ul' | 'ol' }) {
  const Tag = motion[as]
  return (
    <Tag className={className} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.03 } } }}>
      {children}
    </Tag>
  )
}

export const staggerItem = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.22, ease: [0.23, 1, 0.32, 1] as const } },
}
