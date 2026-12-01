import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
const count = async (t: string, f?: (q: any) => any) => {
  let q: any = supabase.from(t).select('*', { count: 'exact', head: true }); if (f) q = f(q)
  const { count: c, error } = await q; if (error) throw error; return (c ?? 0) as number }
export default function Dashboard() {
  const { signOut } = useAuth()
  const [s, setS] = useState<Record<string, number> | null>(null); const [err, setErr] = useState('')
  useEffect(() => { Promise.all([
    count('projects'), count('projects', q => q.eq('status', 'published')), count('services'),
    count('testimonials'), count('contact_messages'), count('contact_messages', q => q.eq('status', 'new'))])
    .then(([p, pp, sv, t, m, mn]) => setS({ 'Projets': p, 'Projets publiés': pp, 'Services': sv, 'Témoignages': t, 'Demandes reçues': m, 'Demandes non traitées': mn }))
    .catch(e => setErr(e.message)) }, [])
  return (<main className="p-8 max-w-5xl mx-auto">
    <header className="flex justify-between items-center mb-8"><h1 className="font-display text-5xl">DASHBOARD</h1>
      <button onClick={signOut} className="px-4 py-2 rounded-full border border-white/20">Déconnexion</button></header>
    {err && <p className="text-uRed" role="alert">{err}</p>}
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{s && Object.entries(s).map(([k, v]) =>
      <div key={k} className="bg-white/5 rounded-2xl p-6"><div className="font-display text-6xl text-uBlue">{v}</div><div className="text-white/60 text-sm">{k}</div></div>)}</div>
  </main>)
}
