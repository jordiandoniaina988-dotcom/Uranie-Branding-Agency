import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { getServices, getSettings } from '../services/content'
import { useAsync } from '../hooks/useAsync'
const NAV = [['/', 'Accueil'], ['/about', 'À propos'], ['/services', 'Services'], ['/portfolio', 'Portfolio'], ['/contact', 'Contact']]
export default function PublicLayout() {
  const [open, setOpen] = useState(false), [hide, setHide] = useState(false); const loc = useLocation()
  const { data: s } = useAsync(getSettings), { data: services } = useAsync(getServices)
  const a = s?.agency ?? {}, f = s?.footer ?? {}, base = import.meta.env.BASE_URL
  useEffect(() => { let y = 0; const h = () => { setHide(scrollY > y && scrollY > 120); y = scrollY }; addEventListener('scroll', h, { passive: true }); return () => removeEventListener('scroll', h) }, [])
  useEffect(() => { setOpen(false); scrollTo(0, 0) }, [loc.pathname])
  useEffect(() => { if (a.name) document.title = s?.seo?.title || a.name }, [s])
  const link = ({ isActive }: { isActive: boolean }) => `text-sm tracking-wide hover:text-uBlue ${isActive ? 'text-uBlue' : ''}`
  return (<div className="bg-uBlack text-white">
    <header className={`fixed top-0 inset-x-0 z-40 transition-transform backdrop-blur bg-uBlack/70 ${hide && !open ? '-translate-y-full' : ''}`}>
      <div className="max-w-7xl mx-auto px-5 md:px-10 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3"><img src={a.logo_url || `${base}logo.png`} alt={a.name || 'Uranie'} className="h-9 w-9" /><span className="font-display text-2xl tracking-widest">URANIE</span></Link>
        <nav className="hidden lg:flex gap-8" aria-label="Navigation principale">{NAV.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'} className={link}>{l}</NavLink>)}</nav>
        <div className="flex items-center gap-3"><Link to="/contact" className="hidden sm:block px-5 py-2 rounded-full bg-uBlue text-sm font-semibold hover:bg-uDeep">Demander un devis</Link>
          <button className="lg:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button></div></div>
      <AnimatePresence>{open && <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: '100vh', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="lg:hidden overflow-hidden bg-uBlack px-5">
        <div className="flex flex-col gap-5 pt-10">{[...NAV, ['/contact', 'Demander un devis']].map(([to, l]) => <Link key={l} to={to} className="font-display text-6xl">{l}</Link>)}</div></motion.nav>}</AnimatePresence>
    </header>
    <main><Outlet /></main>
    <footer className="border-t border-white/10"><div className="max-w-7xl mx-auto px-5 md:px-10 py-16 grid gap-10 md:grid-cols-4 text-sm">
      <div><img src={a.logo_url || `${base}logo.png`} alt="" className="h-12 mb-4" /><p className="text-white/60">{f.about || a.tagline}</p></div>
      <div><h3 className="font-display text-2xl mb-3">Navigation</h3><ul className="space-y-2 text-white/70">{NAV.map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}</ul></div>
      <div><h3 className="font-display text-2xl mb-3">Services</h3><ul className="space-y-2 text-white/70">{services?.map(x => <li key={x.id}><Link to={`/services/${x.slug}`}>{x.title}</Link></li>)}</ul></div>
      <div><h3 className="font-display text-2xl mb-3">Contact</h3><ul className="space-y-2 text-white/70">
        {a.email && <li><a href={`mailto:${a.email}`}>{a.email}</a></li>}{a.phone && <li><a href={`tel:${a.phone}`}>{a.phone}</a></li>}
        {a.whatsapp && <li><a href={`https://wa.me/${String(a.whatsapp).replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp</a></li>}{a.address && <li>{a.address}</li>}
        {Object.entries(a.socials ?? {}).filter(([, v]) => v).map(([k, v]) => <li key={k}><a href={String(v)} target="_blank" rel="noreferrer" className="capitalize">{k}</a></li>)}</ul></div></div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-white/40">© {new Date().getFullYear()} {a.name || 'URANIE BRANDING AGENCY'}. {f.legal}</div></footer></div>)
}
