import { Link, useParams } from 'react-router-dom'
import { getService, getSettings } from '../services/content'
import { useAsync } from '../hooks/useAsync'
import { Img, Section, State, Title } from '../components/public/ui'
import { AboutBlock, ServiceGrid } from './Home'
export const About = () => { const { data } = useAsync(getSettings); return <Section theme="light" className="pt-16"><AboutBlock about={data?.about} /></Section> }
export const Services = () => <Section theme="dark" className="pt-16"><Title>Services</Title><div className="mt-12"><ServiceGrid dark /></div></Section>
export const ServiceDetail = () => { const { slug = '' } = useParams(); const { data, loading, error } = useAsync(() => getService(slug), [slug])
  if (loading || error) return <Section theme="light"><State loading={loading} error={error} /></Section>
  if (!data) return <Section theme="light"><p>Service introuvable. <Link to="/services" className="underline">Retour</Link></p></Section>
  return <Section theme="light" className="pt-16"><Title>{data.title}</Title><div className="mt-10 grid md:grid-cols-2 gap-10">
    <Img src={data.image_url} alt={data.image_alt} className="w-full aspect-[4/3] rounded-3xl" /><div><p className="whitespace-pre-line text-uBlack/80">{data.description || data.short_description}</p>
      <ul className="mt-6 space-y-2">{data.service_items.map(x => <li key={x.id}>• {x.label}</li>)}</ul><Link to="/contact" className="inline-block mt-8 px-7 py-3 rounded-full bg-uBlue text-white font-semibold">Demander un devis</Link></div></div></Section> }
