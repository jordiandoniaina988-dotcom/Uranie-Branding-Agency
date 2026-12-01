import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PAGE, getCategories, getProjects } from '../services/content'
import { useAsync } from '../hooks/useAsync'
import type { Project } from '../types'
import { Btn, Img, Section, State, Title } from '../components/public/ui'
export const ProjectCard = ({ p }: { p: Project }) => <Link to={`/portfolio/${p.slug}`} className="group relative block rounded-3xl overflow-hidden aspect-[4/5] bg-uBlack">
  <Img src={p.cover_url} alt={p.cover_alt || p.title} className="w-full h-full group-hover:scale-110 transition duration-700" />
  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent opacity-80 group-hover:opacity-100 transition" />
  <div className="absolute bottom-0 p-6 text-white"><span className="text-xs text-uYellow">{p.project_categories?.name}</span><h3 className="font-display text-3xl">{p.title}</h3><p className="text-xs opacity-0 group-hover:opacity-80 transition">{p.client}</p></div></Link>
export default function Portfolio() {
  const { data: cats } = useAsync(getCategories)
  const [cat, setCat] = useState(''), [q, setQ] = useState(''), [qd, setQd] = useState(''), [page, setPage] = useState(0)
  const [items, setItems] = useState<Project[]>([]), [total, setTotal] = useState(0), [loading, setLoading] = useState(true), [err, setErr] = useState('')
  useEffect(() => { const t = setTimeout(() => { setQd(q.trim()); setPage(0) }, 350); return () => clearTimeout(t) }, [q])
  useEffect(() => { let on = true; setLoading(true)
    getProjects({ category: cat || undefined, q: qd, page }).then(r => { if (!on) return; setItems(x => page ? [...x, ...r.items] : r.items); setTotal(r.total); setErr('') })
      .catch(e => on && setErr(e.message)).finally(() => on && setLoading(false)); return () => { on = false } }, [cat, qd, page])
  const chip = (on: boolean) => `px-4 py-2 rounded-full text-sm border ${on ? 'bg-uBlue border-uBlue text-white' : 'border-black/20'}`
  return <Section theme="light" className="pt-16"><Title>Portfolio</Title>
    <div className="mt-10 flex flex-wrap gap-2 items-center"><button className={chip(!cat)} onClick={() => { setCat(''); setPage(0) }}>Tout</button>
      {cats?.map(c => <button key={c.id} className={chip(cat === c.slug)} onClick={() => { setCat(c.slug); setPage(0) }}>{c.name}</button>)}
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher…" aria-label="Rechercher un projet" className="ml-auto bg-white rounded-full px-4 py-2 text-sm border border-black/10" /></div>
    <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{items.map(p => <ProjectCard key={p.id} p={p} />)}</div>
    <State loading={loading} error={err} empty={!loading && !err && !items.length ? 'Aucun projet trouvé.' : undefined} />
    {items.length < total && !loading && <div className="text-center mt-12"><Btn onClick={() => setPage(page + 1)}>Charger plus ({total - items.length})</Btn></div>}
  </Section>
}
export { PAGE }
