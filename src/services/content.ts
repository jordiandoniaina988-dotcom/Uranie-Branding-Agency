import { supabase } from '../lib/supabase'
import type { Project, ProjectImage, Service, Settings, Slide, Stat, Step, Testimonial, Category } from '../types'
const ok = <T,>(r: { data: any; error: any }): T => { if (r.error) throw new Error(r.error.message); return r.data as T }
export const getSettings = async (): Promise<Settings> => {
  const rows = ok<{ key: string; value: any }[]>(await supabase.from('site_settings').select('key,value'))
  return Object.fromEntries(rows.map(r => [r.key, r.value])) }
export const getSlides = async () => ok<Slide[]>(await supabase.from('hero_slides').select('id,image_url,image_alt').eq('is_published', true).order('sort_order'))
export const getServices = async () => ok<Service[]>(await supabase.from('services').select('*, service_items(*)').eq('is_published', true).order('sort_order'))
export const getService = async (slug: string) => ok<Service | null>(await supabase.from('services').select('*, service_items(*)').eq('slug', slug).eq('is_published', true).maybeSingle())
export const getStats = async () => ok<Stat[]>(await supabase.from('statistics').select('*').eq('is_published', true).order('sort_order'))
export const getSteps = async () => ok<Step[]>(await supabase.from('process_steps').select('*').eq('is_published', true).order('sort_order'))
export const getTestimonials = async () => ok<Testimonial[]>(await supabase.from('testimonials').select('*').eq('is_published', true).order('sort_order'))
export const getCategories = async () => ok<Category[]>(await supabase.from('project_categories').select('*').order('sort_order'))
export const PAGE = 9
export async function getProjects(o: { category?: string; q?: string; page?: number; limit?: number }) {
  const page = o.page ?? 0, limit = o.limit ?? PAGE
  let sel = supabase.from('projects').select('*, project_categories' + (o.category ? '!inner' : '') + '(id,slug,name)', { count: 'exact' }).eq('status', 'published')
  if (o.category) sel = sel.eq('project_categories.slug', o.category)
  if (o.q) sel = sel.ilike('title', `%${o.q.replace(/[%,]/g, '')}%`)
  const r = await sel.order('sort_order').order('created_at', { ascending: false }).range(page * limit, page * limit + limit - 1)
  return { items: ok<Project[]>(r), total: r.count ?? 0 } }
export async function getProject(slug: string) {
  const p = ok<Project | null>(await supabase.from('projects').select('*, project_categories(id,slug,name)').eq('slug', slug).eq('status', 'published').maybeSingle())
  if (!p) return null
  const images = ok<ProjectImage[]>(await supabase.from('project_images').select('id,url,alt').eq('project_id', p.id).order('sort_order'))
  return { project: p, images } }
export async function sendQuote(f: Record<string, string | null>, file: File | null) {
  let attachment_path: string | null = null
  if (file) {
    const path = `${crypto.randomUUID()}/${file.name.replace(/[^\w.\-]/g, '_')}`
    const up = await supabase.storage.from('contact-attachments').upload(path, file, { contentType: file.type })
    if (up.error) throw new Error('Pièce jointe refusée (PDF/JPG/PNG/WebP, 5 Mo max).')
    attachment_path = path }
  const { error } = await supabase.from('contact_messages').insert({ ...f, attachment_path }) // pas de select : lecture interdite au public
  if (error) throw new Error("Envoi impossible. Vérifiez les champs et réessayez.") }
