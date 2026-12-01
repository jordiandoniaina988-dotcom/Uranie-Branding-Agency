import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { isConfigured } from '../../lib/supabase'
export default function Login() {
  const { signIn, session, isStaff } = useAuth(); const nav = useNavigate()
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null); const [busy, setBusy] = useState(false)
  if (session && isStaff) return <Navigate to="/admin/dashboard" replace />
  const submit = async (e: FormEvent) => { e.preventDefault(); setBusy(true); setError(null)
    const err = await signIn(email, password); setBusy(false)
    if (err) setError('Identifiants incorrects.'); else nav('/admin/dashboard') }
  return (<main className="min-h-screen grid place-items-center p-6">
    <form onSubmit={submit} className="w-full max-w-sm space-y-4 bg-white/5 p-8 rounded-2xl">
      <img src={`${import.meta.env.BASE_URL}logo.png`} alt="Uranie" className="w-16 mx-auto"/>
      <h1 className="font-display text-4xl text-center">ADMINISTRATION</h1>
      {!isConfigured && <p className="text-uRed text-sm">Variables Supabase manquantes (.env).</p>}
      <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="w-full bg-black/40 rounded-lg px-4 py-3"/>
      <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Mot de passe" className="w-full bg-black/40 rounded-lg px-4 py-3"/>
      {error && <p className="text-uRed text-sm" role="alert">{error}</p>}
      <button disabled={busy} className="w-full py-3 rounded-full bg-uBlue font-semibold disabled:opacity-50">{busy ? 'Connexion…' : 'Se connecter'}</button>
    </form></main>)
}
