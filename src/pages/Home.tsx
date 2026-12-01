import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Star } from 'lucide-react'
import { getProjects, getServices, getSettings, getSlides, getStats, getSteps, getTestimonials } from '../services/content'
import { useAsync } from '../hooks/useAsync'
import { Img, Reveal, Section, State, Title } from '../components/public/ui'
import { ProjectCard } from './Portfolio'
export const AboutBlock = ({ about }: { about: any }) => <div className="grid md:grid-cols-2 gap-12 items-center">
  <Reveal><Title>{about?.title ?? 'Beyond design.'}</Title>
    <div className="mt-8 space-y-6 text-uBlack/70">{(['vision', 'mission', 'approach', 'expertise'] as const).filter(k => about?.[k]).map(k =>
      <div key={k}><h3 className="font-display text-2xl text-uBlue capitalize">{{ vision: 'Notre vision', mission: 'Notre mission', approach: 'Notre approche', expertise: 'Notre expertise' }[k]}</h3><p>{about[k]}</p></div>)}</div></Reveal>
  <Reveal delay={.1}><Img src={about?.image_url ?? null} alt="" className="w-full aspect-[4/5] rounded-[2rem]" /></Reveal></div>
export const ServiceGrid = ({ dark }: { dark?: boolean }) => { const { data, loading, error } = useAsync(getServices)
  return <><State loading={loading} error={error} empty={data && !data.length ? 'Aucun service publié.' : undefined} />
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">{data?.map((s, i) => <Reveal key={s.id} delay={i * .08}>
      <Link to={`/services/${s.slug}`} className={`group block rounded-3xl overflow-hidden h-full ${dark ? 'bg-white/5' : 'bg-white'} ${i % 2 ? 'lg:mt-10' : ''}`}>
        <Img src={s.image_url} alt={s.image_alt} className="w-full aspect-[4/3] group-hover:scale-105 transition duration-700" />
        <div className="p-6"><h3 className="font-display text-3xl">{s.title}</h3><p className="text-sm opacity-70 mt-2">{s.short_description}</p>
          <ul className="mt-4 text-xs opacity-60 space-y-1">{s.service_items.slice(0, 4).map(x => <li key={x.id}>• {x.label}</li>)}</ul>
          <span className="inline-flex items-center gap-1 mt-5 text-uBlue font-semibold text-sm">Découvrir <ArrowUpRight size={16} /></span></div></Link></Reveal>)}</div></> }
export default function Home() {
  const { data: s } = useAsync(getSettings), { data: slides } = useAsync(getSlides), { data: stats } = useAsync(getStats)
  const { data: steps } = useAsync(getSteps), { data: tms } = useAsync(getTestimonials), { data: pr } = useAsync(() => getProjects({ limit: 6 }))
  const [i, setI] = useState(0); const h = s?.hero ?? {}, cta = s?.cta ?? {}
  useEffect(() => { if (!slides || slides.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setI(x => (x + 1) % slides.length), 6000); return () => clearInterval(t) }, [slides])
  return (<>
    <section className="relative min-h-screen flex items-end overflow-hidden bg-uBlack">
      {slides?.map((sl, k) => <img key={sl.id} src={sl.image_url ?? ''} alt={sl.image_alt ?? ''} className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${k === i ? 'opacity-50' : 'opacity-0'}`} />)}
      <div className="absolute -right-40 top-10 w-[40rem] h-[40rem] rounded-full bg-uBlue/30 blur-[140px]" />
      <div className="relative max-w-7xl mx-auto px-5 md:px-10 pb-16 pt-32 w-full"><Reveal>
        <h1 className="font-display text-[22vw] md:text-[13vw] leading-[.85]">{h.line1 ?? 'WE BUILD BRANDS.'}<br /><span className="text-uBlue">{h.line2 ?? 'WE CREATE IMPACT.'}</span></h1>
        <div className="mt-10 flex flex-col md:flex-row gap-8 md:items-end justify-between"><p className="max-w-md text-white/70">{h.subtitle}</p>
          <div className="flex gap-3 flex-wrap"><Link to="/portfolio" className="px-7 py-3 rounded-full bg-uBlue font-semibold">{h.cta1 ?? 'Explore Our Work'}</Link>
            <Link to="/contact" className="px-7 py-3 rounded-full border border-white/30 font-semibold">{h.cta2 ?? 'Start a Project'}</Link></div></div></Reveal></div></section>
    <Section theme="light"><AboutBlock about={s?.about} /></Section>
    <Section theme="dark"><Title>From concept to <span className="text-uBlue">creation</span></Title><div className="mt-12"><ServiceGrid dark /></div></Section>
    <Section theme="light"><div className="flex justify-between items-end mb-12"><Title>Ideas we’ve brought to <span className="text-uBlue">life</span></Title><Link to="/portfolio" className="underline">Tout voir</Link></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{pr?.items.map(p => <ProjectCard key={p.id} p={p} />)}</div></Section>
    {!!stats?.length && <Section theme="dark"><div className="grid grid-cols-2 md:grid-cols-4 gap-8">{stats.map(x => <Reveal key={x.id}><div className="font-display text-7xl md:text-9xl text-uBlue">{x.value}{x.suffix}</div><div className="text-white/60 text-sm border-t border-white/20 pt-2">{x.label}</div></Reveal>)}</div></Section>}
    {!!steps?.length && <Section theme="light"><Title>A simple process. A big <span className="text-uBlue">impact.</span></Title>
      <div className="mt-12 grid md:grid-cols-4 gap-8">{steps.map(x => <Reveal key={x.id}><div className="font-display text-6xl text-uYellow [-webkit-text-stroke:1px_#111]">{String(x.step_number).padStart(2, '0')}</div><h3 className="font-display text-3xl mt-2">{x.title}</h3><p className="text-sm text-uBlack/70">{x.description}</p></Reveal>)}</div></Section>}
    {!!tms?.length && <Section theme="light" className="border-t border-black/10"><Title>Ils nous font <span className="text-uBlue">confiance</span></Title>
      <div className="mt-12 grid md:grid-cols-3 gap-5">{tms.map(t => <Reveal key={t.id}><figure className="bg-white rounded-3xl p-7 h-full">
        {t.rating && <div className="flex text-uBlue mb-3">{Array.from({ length: t.rating }).map((_, k) => <Star key={k} size={16} fill="currentColor" />)}</div>}
        <blockquote className="text-uBlack/80">{t.content}</blockquote><figcaption className="mt-5 flex items-center gap-3">{t.photo_url && <Img src={t.photo_url} alt="" className="w-10 h-10 rounded-full" />}<div><b>{t.author_name}</b><div className="text-xs opacity-60">{t.company}</div></div></figcaption></figure></Reveal>)}</div></Section>}
    <Section theme="dark"><Reveal><h2 className="font-display text-7xl md:text-[10vw] leading-[.9]">{cta.title ?? "LET'S CREATE SOMETHING EXTRAORDINARY."}</h2>
      <p className="mt-6 text-white/70 max-w-xl">{cta.text}</p><Link to="/contact" className="inline-block mt-8 px-8 py-4 rounded-full bg-uBlue font-semibold">{cta.button ?? 'Start Your Project'}</Link></Reveal></Section>
  </>)
}
