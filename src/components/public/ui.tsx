import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
export const Reveal = ({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) =>
  <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: .6, delay }}>{children}</motion.div>
export const Section = ({ theme, id, children, className = '' }: { theme: 'dark' | 'light'; id?: string; children: ReactNode; className?: string }) =>
  <section id={id} className={`${theme === 'dark' ? 'bg-uBlack text-white' : 'bg-uOff text-uBlack'} ${className}`}><div className="max-w-7xl mx-auto px-5 md:px-10 py-20 md:py-32">{children}</div></section>
export const Title = ({ children }: { children: ReactNode }) => <h2 className="font-display text-6xl md:text-8xl leading-[.9] tracking-wide">{children}</h2>
export const State = ({ loading, error, empty }: { loading?: boolean; error?: string | null; empty?: string }) =>
  loading ? <p className="opacity-60 py-10">Chargement…</p> : error ? <p className="text-uRed py-10" role="alert">{error}</p> : empty ? <p className="opacity-60 py-10">{empty}</p> : null
export const Img = ({ src, alt, className = '' }: { src: string | null; alt?: string | null; className?: string }) =>
  src ? <img src={src} alt={alt ?? ''} loading="lazy" decoding="async" className={`object-cover ${className}`} /> : <div className={`bg-uBlue/20 ${className}`} />
export const Btn = ({ children, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) =>
  <button {...p} className={`px-7 py-3 rounded-full bg-uBlue hover:bg-uDeep transition font-semibold disabled:opacity-50 ${p.className ?? ''}`}>{children}</button>
export const embed = (u: string) => { const y = u.match(/(?:youtu\.be\/|v=)([\w-]{11})/), v = u.match(/vimeo\.com\/(\d+)/)
  return y ? `https://www.youtube.com/embed/${y[1]}` : v ? `https://player.vimeo.com/video/${v[1]}` : null }
