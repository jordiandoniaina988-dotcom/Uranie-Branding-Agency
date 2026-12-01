import { lazy, Suspense } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import RequireAdmin from './components/admin/RequireAdmin'
import PublicLayout from './layouts/PublicLayout'
import Home from './pages/Home'
const Portfolio = lazy(() => import('./pages/Portfolio')), ProjectDetail = lazy(() => import('./pages/ProjectDetail')), Contact = lazy(() => import('./pages/Contact'))
const About = lazy(() => import('./pages/Pages').then(m => ({ default: m.About }))), Services = lazy(() => import('./pages/Pages').then(m => ({ default: m.Services })))
const ServiceDetail = lazy(() => import('./pages/Pages').then(m => ({ default: m.ServiceDetail })))
const Login = lazy(() => import('./pages/admin/Login')), Dashboard = lazy(() => import('./pages/admin/Dashboard'))
export default function App() {
  return (<HashRouter><AuthProvider><Suspense fallback={<div className="p-10">Chargement…</div>}><Routes>
    <Route element={<PublicLayout />}>
      <Route path="/" element={<Home />} /><Route path="/about" element={<About />} /><Route path="/services" element={<Services />} /><Route path="/services/:slug" element={<ServiceDetail />} />
      <Route path="/portfolio" element={<Portfolio />} /><Route path="/portfolio/:slug" element={<ProjectDetail />} /><Route path="/contact" element={<Contact />} /></Route>
    <Route path="/admin/login" element={<Login />} />
    <Route path="/admin" element={<RequireAdmin />}><Route index element={<Navigate to="dashboard" replace />} /><Route path="dashboard" element={<Dashboard />} /></Route>
    <Route path="*" element={<Navigate to="/" replace />} /></Routes></Suspense></AuthProvider></HashRouter>)
}
