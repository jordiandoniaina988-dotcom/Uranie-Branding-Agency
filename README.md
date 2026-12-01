# URANIE BRANDING AGENCY
1. Supabase : exécuter `supabase/init.sql` dans le SQL Editor, créer l'admin (voir fin du script).
2. GitHub > Settings > Secrets and variables > Actions > **Variables** : `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. GitHub > Settings > Pages > Source : **GitHub Actions**.
4. `git push` sur `main` : le site se déploie. Admin : `#/admin`.
Dev local : copier `.env.example` en `.env.local`, renseigner la clé, `npm i && npm run dev`.
