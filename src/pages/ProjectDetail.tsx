import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProject } from '../services/content'
import { useAsync } from '../hooks/useAsync'
import { Img, Section, State, Title, embed } from '../components/public/ui'
export default function ProjectDetail() {
  const { slug = '' } = useParams(); const { data, loading, error } = useAsync(() => getProject(slug), [slug]); const [lb, setLb] = useState<string | null>(null)
  if (loading || error) return <Section theme="light"><State loading={loading} error={error} /></Section>
  if (!data) return <Section theme="light"><p>Projet introuvable. <Link to="/portfolio" className="underline">Retour au portfolio</Link></p></Section>
  const { project: p, images } = data, em = p.video_url ? embed(p.video_url) : null
  return <><title>{p.seo_title || p.title}</title>
    <Section theme="light" className="pt-16"><Link to="/portfolio" className="text-sm underline">← Portfolio</Link>
      <div className="mt-6 grid md:grid-cols-3 gap-10"><div className="md:col-span-2"><span className="text-uBlue text-sm">{p.project_categories?.name}</span><Title>{p.title}</Title></div>
        <dl className="text-sm space-y-2">{p.client && <div><dt className="opacity-50">Client</dt><dd>{p.client}</dd></div>}{p.project_date && <div><dt className="opacity-50">Date</dt><dd>{new Date(p.project_date).toLocaleDateString('fr-FR')}</dd></div>}
          {!!p.services_done?.length && <div><dt className="opacity-50">Services</dt><dd>{p.services_done.join(', ')}</dd></div>}</dl></div>
      <Img src={p.cover_url} alt={p.cover_alt || p.title} className="w-full max-h-[80vh] rounded-3xl mt-10" />
      <div className="mt-10 max-w-3xl whitespace-pre-line text-uBlack/80">{p.description || p.short_description}</div>
      {p.video_url && <div className="mt-12 aspect-video rounded-3xl overflow-hidden bg-black">{em ? <iframe src={em} title={p.title} className="w-full h-full" allowFullScreen loading="lazy" /> : <video src={p.video_url} controls preload="none" className="w-full h-full" />}</div>}
      <div className="mt-12 columns-1 sm:columns-2 gap-4 [&>*]:mb-4">{images.map(im => <button key={im.id} onClick={() => setLb(im.url)} className="block w-full"><Img src={im.url} alt={im.alt || p.title} className="w-full rounded-2xl" /></button>)}</div></Section>
    {lb && <div role="dialog" aria-modal className="fixed inset-0 z-50 bg-black/95 grid place-items-center p-4" onClick={() => setLb(null)} onKeyDown={e => e.key === 'Escape' && setLb(null)} tabIndex={0} ref={el => el?.focus()}>
      <img src={lb} alt="" className="max-h-full max-w-full" /><button className="absolute top-4 right-6 text-white text-4xl" aria-label="Fermer">×</button></div>}</>
}
