import { Link } from 'react-router-dom'
export default function Home() {
  return (<main className="min-h-screen flex flex-col items-center justify-center text-center px-6">
    <img src={`${import.meta.env.BASE_URL}logo.png`} alt="Uranie" className="w-32 mb-6"/>
    <h1 className="font-display text-7xl md:text-9xl leading-none">WE BUILD BRANDS.<br/><span className="text-uBlue">WE CREATE IMPACT.</span></h1>
    <p className="mt-6 text-white/60 max-w-xl">Front office en cours de construction (étape 4).</p>
    <Link to="/admin" className="mt-8 text-sm underline text-white/50">Administration</Link>
  </main>)
}
