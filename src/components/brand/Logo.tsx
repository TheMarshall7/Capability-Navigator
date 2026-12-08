import { useId } from 'react'
import { clsx } from 'clsx'

/**
 * Youbility brand mark — a person with raised arms forming a "Y", in a blue→cyan rounded tile.
 * Vector rebuild of the supplied logo (public/brand/youbility-icon.png) so it stays crisp at every size
 * and works on dark backgrounds.
 */
export function LogoMark({ size = 32, className }: { size?: number; className?: string; light?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-base`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0A63F2" />
          <stop offset="0.55" stopColor="#0074F7" />
          <stop offset="1" stopColor="#0050F4" />
        </linearGradient>
        <radialGradient id={`${id}-cyan`} cx="92" cy="6" r="62" gradientUnits="userSpaceOnUse">
          <stop stopColor="#05DCFE" />
          <stop offset="1" stopColor="#05DCFE" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-sky`} cx="6" cy="96" r="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#04B4FE" stopOpacity="0.95" />
          <stop offset="1" stopColor="#04B4FE" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-fig`} x1="30" y1="20" x2="62" y2="80" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#D6EAFD" />
        </linearGradient>
        <linearGradient id={`${id}-fold`} x1="40" y1="48" x2="50" y2="62" gradientUnits="userSpaceOnUse">
          <stop stopColor="#EAF4FE" />
          <stop offset="1" stopColor="#8CC8FA" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="27" fill={`url(#${id}-base)`} />
      <rect width="100" height="100" rx="27" fill={`url(#${id}-cyan)`} />
      <rect width="100" height="100" rx="27" fill={`url(#${id}-sky)`} />
      {/* left arm (behind) */}
      <path d="M22.5 33.5 L49.5 60.5" stroke={`url(#${id}-fold)`} strokeWidth="20.5" strokeLinecap="round" />
      {/* right arm + body (front) */}
      <path d="M77.5 33.5 L55.5 55.5 Q50 61 50 69 V76" stroke={`url(#${id}-fig)`} strokeWidth="20.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* head */}
      <circle cx="50" cy="25" r="10.3" fill={`url(#${id}-fig)`} />
    </svg>
  )
}

/** The "Youbility" wordmark: navy "You" + blue-gradient "bility" in a rounded heavy face. */
export function Wordmark({ light = false, className, size = 22 }: { light?: boolean; className?: string; size?: number }) {
  return (
    <span
      className={clsx('font-logo leading-none tracking-[-0.02em]', className)}
      style={{ fontSize: size, fontWeight: 900 }}
    >
      <span style={{ color: light ? '#FFFFFF' : '#072D6E' }}>You</span>
      <span
        style={{
          background: light ? 'linear-gradient(180deg,#7CC6FF,#3B9BFF)' : 'linear-gradient(180deg,#0A9BFA,#0061F9)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
        }}
      >
        bility
      </span>
    </span>
  )
}

export function Logo({ className, light = false, size = 32 }: { className?: string; light?: boolean; size?: number }) {
  return (
    <span className={clsx('inline-flex items-center gap-2.5', className)}>
      <LogoMark size={size} />
      <Wordmark light={light} size={Math.round(size * 0.72)} />
    </span>
  )
}
