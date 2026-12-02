import { liveCatalog } from '~/composables/useSiteData'
import { weddingCategories } from '~/data/weddingCategories'

// Friendly search synonyms so everyday words match category names.
const synonyms = {
  photo: 'photograph',
  photos: 'photograph',
  camera: 'photograph',
  video: 'videograph',
  salon: 'salons beauty',
  makeup: 'beauty',
  beautician: 'beauty',
  hair: 'beauty',
  mehendi: 'mehendi',
  hall: 'venue reception',
  hotel: 'venue hotels',
  resort: 'venue',
  beach: 'bentota galle',
  flower: 'florists',
  flowers: 'florists',
  floral: 'florists',
  decor: 'decoration',
  cake: 'cakes',
  planner: 'organisers planners',
  dj: 'entertainment',
  band: 'entertainment bands',
  music: 'entertainment',
  dress: 'attire',
  saree: 'attire sarees',
  gown: 'attire',
  ring: 'jewellery',
  gold: 'jewellery',
  jewelry: 'jewellery',
  car: 'transport',
  cars: 'transport',
  catering: 'caterers foods',
  food: 'foods',
  invitation: 'stationery invitations',
  astrology: 'astrologers',
  tent: 'marquee',
  registration: 'registrar'
}

// One dropdown that both orders and filters by star rating.
export const sortOptions = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'all', label: 'All ratings' },
  { value: 'stars-5', label: '★★★★★  5 stars' },
  { value: 'stars-4', label: '★★★★☆  4 stars' },
  { value: 'stars-3', label: '★★★☆☆  3 stars' },
  { value: 'stars-2', label: '★★☆☆☆  2 stars' },
  { value: 'stars-1', label: '★☆☆☆☆  1 star' }
]

// Old links (?sort=rating / price-asc / price-desc) still work.
export const normaliseSort = (sort) => {
  if (sort === 'rating') return 'all'
  return sortOptions.some((o) => o.value === sort) ? sort : 'recommended'
}

// A listing counts as "N stars" when its rating rounds to N
// (4.5–5.0 = 5 stars, 3.5–4.4 = 4 stars, …) – the same way stars are shown.
export const starBand = (rating) => (rating ? Math.min(5, Math.max(1, Math.round(rating))) : 0)

// ---- Ordering ----
// 1. Featured listings (a paid placement set in the admin panel) always come
//    first while their featured period runs – highest payment first, then
//    whoever was featured earliest.
// 2. "Recommended": every other listing in a random order that changes on
//    each visit (stable while browsing, so "Load more" never repeats a card).
// 3. "All ratings" / "N stars": the others by rating instead.
const byFeatured = (a, b) =>
  (b.featuredAmount || 0) - (a.featuredAmount || 0) || String(a.featuredFrom || '').localeCompare(String(b.featuredFrom || ''))

// Deterministic shuffle: the same seed gives the same order.
const mix = (str, seed) => {
  let h = (2166136261 ^ seed) >>> 0
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  h ^= h >>> 16
  h = Math.imul(h, 2246822507)
  h ^= h >>> 13
  h = Math.imul(h, 3266489909)
  return (h ^ (h >>> 16)) >>> 0
}
const shuffled = (list, seed) => list.map((x) => [mix(String(x.id), seed), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1])

// A new random order each time a listings page is opened (kept while hydrating).
export const useShuffleSeed = () => {
  const fresh = () => Math.floor(Math.random() * 2147483647)
  const seed = useState('catalog:seed', fresh)
  if (import.meta.client && !useNuxtApp().isHydrating) seed.value = fresh()
  return seed
}

const byRating = (a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0)

const normalise = (s) => (s || '').toString().toLowerCase().trim()

export const categoryName = (key) => weddingCategories.find((c) => c.key === key)?.name ?? ''

const haystack = (item) =>
  normalise(
    [item.name, item.owner, categoryName(item.categoryKey), item.categoryKey, item.sub, item.location, item.area].join(' ')
  )

export function filterCatalog({ q = '', loc = '', category = '', sub = '', sort = 'recommended', seed = 0 } = {}) {
  const terms = normalise(q).split(/\s+/).filter((t) => t.length > 1)

  const list = liveCatalog().filter((item) => {
    const hay = haystack(item)
    const textOk = terms.every((t) => {
      if (hay.includes(t)) return true
      const syn = synonyms[t]
      return syn ? syn.split(' ').some((s) => hay.includes(s)) : false
    })
    const locOk = !loc || normalise(item.location) === normalise(loc)
    const catOk = !category || item.categoryKey === category
    const subOk = !sub || normalise(item.sub) === normalise(sub)
    return textOk && locOk && catOk && subOk
  })

  const mode = normaliseSort(sort)
  // "N stars": only listings in that star band
  const pool = mode.startsWith('stars-') ? list.filter((item) => starBand(item.rating) === Number(mode.split('-')[1])) : list
  const top = pool.filter((item) => item.featured).sort(byFeatured)
  const rest = pool.filter((item) => !item.featured)
  // "All ratings" / "N stars": highest rated first (unrated last)
  return [...top, ...(mode === 'recommended' ? shuffled(rest, seed) : rest.sort(byRating))]
}

// URL slug for a sub-category, matching weddingdirectory.lk
// e.g. "Settee Backs & Oil Lamps" -> "settee-backs-and-oil-lamps"
export const subSlug = (name) =>
  String(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

// Finds { category, sub } for a slug, or null.
export function findSubBySlug(slug) {
  for (const category of weddingCategories) {
    const sub = category.subcategories.find((s) => subSlug(s) === slug)
    if (sub) return { category, sub }
  }
  return null
}

// Builds a link to the catalog with optional filters, e.g. catalogLink({ category: 'photography' }).
// A sub-category (without a text search) gets its own page: /sub-category/<slug>.
export function catalogLink({ q, loc, category, sub, sort } = {}) {
  const query = {}
  if (sub && !q) {
    if (loc) query.loc = loc
    if (sort && sort !== 'recommended') query.sort = sort
    return { path: `/sub-category/${subSlug(sub)}`, query }
  }
  if (q) query.q = q
  if (loc) query.loc = loc
  if (category) query.category = category
  if (sub) query.sub = sub
  if (sort && sort !== 'recommended') query.sort = sort
  return { path: '/catalog', query }
}
