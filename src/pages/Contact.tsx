import { useRef, useState, type FormEvent } from 'react'
import { getServices, sendQuote } from '../services/content'
import { useAsync } from '../hooks/useAsync'
import { Btn, Section, Title } from '../components/public/ui'
const inp = 'w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3'
export default function Contact() {
  const { data: services } = useAsync(getServices); const t0 = useRef(Date.now())
  const [st, setSt] = useState<'idle' | 'busy' | 'ok'>('idle'), [err, setErr] = useState('')
  const submit = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const fm = e.currentTarget; const d = new FormData(fm)
    if (d.get('website') || Date.now() - t0.current < 3000) { setSt('ok'); return } // honeypot + délai minimal
    const g = (k: string) => String(d.get(k) ?? '').trim() || null; const file = d.get('file') as File
    if (file?.size > 5 * 1024 * 1024) return setErr('Pièce jointe trop lourde (5 Mo max).')
    setSt('busy'); setErr('')
    try { await sendQuote({ full_name: g('full_name'), company: g('company'), email: g('email'), phone: g('phone'), service_type: g('service_type'), budget: g('budget'), message: g('message') }, file?.size ? file : null); setSt('ok'); fm.reset() }
    catch (x: any) { setErr(x.message); setSt('idle') } }
  if (st === 'ok') return <Section theme="dark" className="min-h-screen pt-24"><Title>Merci !</Title><p className="mt-6 text-white/70">Votre demande a bien été envoyée. Nous vous répondons rapidement.</p></Section>
  return <Section theme="dark" className="pt-24"><Title>Demander un <span className="text-uBlue">devis</span></Title>
    <form onSubmit={submit} className="mt-10 grid md:grid-cols-2 gap-4 max-w-4xl">
      <input name="full_name" required minLength={2} maxLength={120} placeholder="Nom complet *" aria-label="Nom complet" className={inp} />
      <input name="company" maxLength={160} placeholder="Entreprise" aria-label="Entreprise" className={inp} />
      <input name="email" type="email" required maxLength={200} placeholder="Email *" aria-label="Email" className={inp} />
      <input name="phone" type="tel" maxLength={40} placeholder="Téléphone" aria-label="Téléphone" className={inp} />
      <select name="service_type" aria-label="Type de service" className={inp} defaultValue=""><option value="">Type de service</option>{services?.map(s => <option key={s.id} value={s.title} className="text-black">{s.title}</option>)}</select>
      <input name="budget" maxLength={80} placeholder="Budget indicatif (facultatif)" aria-label="Budget" className={inp} />
      <textarea name="message" required minLength={10} maxLength={5000} rows={6} placeholder="Description du projet *" aria-label="Description" className={`${inp} md:col-span-2`} />
      <input name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" aria-label="Pièce jointe" className="md:col-span-2 text-sm" />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {err && <p className="text-uRed md:col-span-2" role="alert">{err}</p>}
      <Btn disabled={st === 'busy'} className="md:col-span-2 justify-self-start">{st === 'busy' ? 'Envoi…' : 'Envoyer ma demande'}</Btn></form></Section>
}
