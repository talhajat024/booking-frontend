export const BUSINESS_CATEGORIES = [
    'home',
    'professional',
    'creative',
    'health',
    'education',
    'events',
    'other'
] as const;

export type BusinessCategory = (typeof BUSINESS_CATEGORIES)[number];

export const CATEGORY_LABELS : Record<BusinessCategory, string> = {
    home:'Home Services',
    professional:'Professional Services',
    creative:'Creative Services',
    health:'Health & Wellness',
    education:'Education',
    events:'Events',
    other:'Other',
}



