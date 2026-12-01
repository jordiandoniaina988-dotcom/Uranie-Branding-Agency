import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// base relatif : fonctionne sur user.github.io/repo/, domaine perso ou racine. Surchargeable via VITE_BASE_PATH.
export default defineConfig({ base: process.env.VITE_BASE_PATH ?? './', plugins: [react()] })
