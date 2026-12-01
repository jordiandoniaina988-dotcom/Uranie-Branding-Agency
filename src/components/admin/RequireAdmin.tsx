import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
// Garde visuelle uniquement : la vraie protection est assurée par les politiques RLS.
export default function RequireAdmin() {
  const { session, isStaff, loading, signOut } = useAuth()
  if (loading) return <div className="p-10 text-white/60">Chargement…</div>
  if (!session) return <Navigate to="/admin/login" replace />
  if (!isStaff) return (
    <div className="p-10 max-w-md"><p className="mb-4">Ce compte n'a pas les droits d'administration.</p>
      <button onClick={signOut} className="px-4 py-2 bg-uBlue rounded-full">Se déconnecter</button></div>)
  return <Outlet />
}
