export interface Category { id: string; slug: string; name: string }
export interface Project { id: string; slug: string; title: string; client: string | null; short_description: string | null; description: string | null
  cover_url: string | null; cover_alt: string | null; video_url: string | null; project_date: string | null; services_done: string[]
  seo_title: string | null; seo_description: string | null; project_categories: Category | null }
export interface ProjectImage { id: string; url: string; alt: string | null }
export interface ServiceItem { id: string; label: string }
export interface Service { id: string; slug: string; title: string; short_description: string | null; description: string | null
  image_url: string | null; image_alt: string | null; service_items: ServiceItem[] }
export interface Testimonial { id: string; author_name: string; company: string | null; photo_url: string | null; content: string; rating: number | null }
export interface Stat { id: string; label: string; value: string; suffix: string | null }
export interface Step { id: string; step_number: number; title: string; description: string | null }
export interface Slide { id: string; image_url: string | null; image_alt: string | null }
export type Settings = Record<string, any>
