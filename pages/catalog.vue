<template>
  <div class="relative min-h-screen bg-ivory">
    <AppNavbar />

    <main>
      <CategoryHero
        v-if="activeCategory"
        :key="activeCategory.key"
        :category="activeCategory"
        :slides="activeCategorySlides"
        :tagline="categoryTagline(activeCategory.key)"
      />
      <CatalogHero v-else />

      <div v-if="!showListings" class="sticky top-[72px] z-40 border-y border-rosewood/10 bg-ivory/95 shadow-sm backdrop-blur-md">
        <form class="container-site grid grid-cols-2 gap-2.5 py-3 sm:flex sm:gap-2.5" role="search" @submit.prevent="applySearch">
          <label class="relative col-span-2 sm:min-w-0 sm:flex-1">
            <span class="sr-only">Search WeddingDirectory services</span>
            <AppIcon name="search" :size="18" class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-charcoal-soft" />
            <input
              v-model="draftQ"
              type="search"
              placeholder="Search WeddingDirectory services"
              class="h-12 w-full rounded-full border border-rosewood/15 bg-white pl-11 pr-4 text-[15px] text-charcoal shadow-sm outline-none transition placeholder:text-charcoal-soft/60 focus:border-rosewood/40 focus:ring-4 focus:ring-rosewood/10"
              @input="debouncedSearch"
            >
          </label>
          <label class="relative min-w-0 sm:w-44 sm:shrink-0">
            <span class="sr-only">Location</span>
            <AppIcon name="pin" :size="16" class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-green-600" />
            <select
              :value="filters.loc"
              class="select-pill pl-10"
              @change="update({ loc: $event.target.value })"
            >
              <option value="">All locations</option>
              <option v-for="l in locations" :key="l" :value="l">{{ l }}</option>
            </select>
            <AppIcon name="chevronDown" :size="15" class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-charcoal-soft" />
          </label>
          <label class="relative min-w-0 sm:w-48 sm:shrink-0">
            <span class="sr-only">Sort by</span>
            <select :value="filters.sort" class="select-pill pl-4" @change="update({ sort: $event.target.value })">
              <option v-for="s in sortOptions" :key="s.value" :value="s.value">{{ s.label }}</option>
            </select>
            <AppIcon name="chevronDown" :size="15" class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-charcoal-soft" />
          </label>
        </form>
      </div>
      <AppBreadcrumb :items="crumbs" class="border-b border-rosewood/10" />

      <!-- Category page: services + rotating side banners (no vendor profiles) -->
      <section v-if="!showListings" class="container-site py-10 sm:py-12">
        <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] xl:gap-12">
          <div class="min-w-0">
            <div class="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p class="eyebrow">Browse by service</p>
                <h2 class="mt-2 font-serif text-3xl font-semibold">{{ activeCategory.name }}</h2>
              </div>
              <p class="text-sm text-charcoal-soft">Choose a service to see its vendors</p>
            </div>
            <div class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
              <NuxtLink
                v-for="tile in activeSubcategories"
                :key="tile.name"
                :to="catalogLink({ category: activeCategory.key, sub: tile.name })"
                class="sub-tile group block"
              >
                <span class="block aspect-[4/3] overflow-hidden rounded-xl">
                  <img :src="tile.image" alt="" class="h-full w-full object-cover transition duration-700 group-hover:scale-110" loading="lazy">
                </span>
                <span class="mt-2.5 block px-1 text-left text-[13px] font-semibold leading-snug text-charcoal transition group-hover:text-rosewood sm:text-sm">
                  {{ tile.name }}
                </span>
                <span class="block px-1 pb-0.5 text-left text-[11px] text-charcoal-soft">
                  {{ tile.count ? `${tile.count} listing${tile.count > 1 ? 's' : ''}` : 'Explore' }}
                </span>
              </NuxtLink>
            </div>
          </div>
          <CategorySidebar :key="activeCategory.key" :category-key="activeCategory.key" class="lg:sticky lg:top-[150px] lg:self-start" />
        </div>
      </section>

      <!-- Results: left filters + photo grid -->
      <template v-else>
        <!-- phones / tablets: sticky search + filters button -->
        <div class="sticky top-[72px] z-30 border-b border-line bg-white/95 backdrop-blur-md lg:hidden">
          <form class="container-site flex items-center gap-2 py-3" role="search" @submit.prevent="applySearch">
            <label class="relative min-w-0 flex-1">
              <span class="sr-only">Search vendors, services or areas</span>
              <AppIcon name="search" :size="17" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                v-model="draftQ"
                type="search"
                placeholder="Search vendors, services or areas"
                class="h-11 w-full rounded-xl border border-field bg-white pl-10 pr-3 text-[14px] text-foreground outline-none transition placeholder:text-faint focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                @input="debouncedSearch"
              >
            </label>
            <button type="button" class="relative inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-secondary px-4 text-[14px] font-medium text-primary transition hover:bg-rosebg" :aria-expanded="filtersOpen" @click="filtersOpen = true">
              <AppIcon name="sliders" :size="16" />
              Filters
              <span v-if="activeFilterCount" class="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-semibold text-white">{{ activeFilterCount }}</span>
            </button>
          </form>
        </div>

        <section class="container-site py-8 sm:py-10">
          <div class="grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[270px_minmax(0,1fr)] xl:gap-12">
            <!-- desktop sidebar -->
            <aside class="catalog-aside hidden lg:block" aria-label="Search and filters">
              <div class="aside-head">
                <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-[#9a4a63] text-white shadow-soft">
                  <AppIcon name="sliders" :size="18" />
                </span>
                <div class="min-w-0 flex-1">
                  <p class="font-heading text-[1.3rem] font-semibold leading-tight text-foreground">Search &amp; filters</p>
                  <p class="text-xs text-muted"><span class="font-semibold text-primary">{{ results.length }}</span> {{ results.length === 1 ? 'vendor' : 'vendors' }} found</p>
                </div>
                <span v-if="activeFilterCount" class="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-white" :title="`${activeFilterCount} active ${activeFilterCount === 1 ? 'filter' : 'filters'}`">{{ activeFilterCount }}</span>
              </div>
              <CatalogFilters
                :filters="filters"
                :categories="categoryOptions"
                :places="locationOptions"
                :category-total="categoryTotal"
                :location-total="locationTotal"
                :has-filters="hasFilters"
                @update="onFilter"
                @search="(q) => onFilter({ q })"
                @clear="clearAll"
              />
            </aside>

            <!-- results -->
            <div class="min-w-0">
              <p
                v-if="subFallback"
                class="mb-6 flex items-start gap-3 rounded-2xl bg-gold-light/30 px-4 py-3 text-sm text-charcoal ring-1 ring-gold/30"
                role="status"
              >
                <AppIcon name="sparkles" :size="18" class="mt-0.5 shrink-0 text-gold-dark" />
                <span>No exact matches found – showing other available listings.</span>
              </p>

              <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
                <p class="text-sm text-charcoal-soft" aria-live="polite">
                  Showing <span class="font-semibold text-charcoal">{{ visible.length }}</span> of
                  <span class="font-semibold text-charcoal">{{ results.length }}</span>
                  {{ results.length === 1 ? 'professional' : 'professionals' }}
                  <template v-if="summary"> for <span class="font-semibold text-rosewood">{{ summary }}</span></template>
                </p>
                <button v-if="hasFilters" type="button" class="text-sm font-medium text-rosewood underline-offset-4 hover:underline" @click="clearAll">
                  Clear all filters
                </button>
              </div>

              <TransitionGroup v-if="results.length" tag="div" name="list" class="relative grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4 lg:gap-6">
                <CatalogCard v-for="item in visible" :key="item.id" :item="item" compact />
              </TransitionGroup>

              <div v-else class="card-surface flex flex-col items-center px-6 py-16 text-center">
                <span class="grid h-16 w-16 place-items-center rounded-full bg-rosewood-50 text-rosewood">
                  <AppIcon name="search" :size="26" />
                </span>
                <template v-if="starFilter">
                  <h2 class="mt-5 font-serif text-2xl font-semibold">No {{ starFilter }}-star professionals yet</h2>
                  <p class="mt-2 max-w-md text-charcoal-soft">
                    None of the matching professionals currently has a {{ starFilter }}-star rating. Try another rating or see them all.
                  </p>
                  <button type="button" class="btn-primary mt-6" @click="update({ sort: 'all' })">Show all ratings</button>
                </template>
                <template v-else>
                  <h2 class="mt-5 font-serif text-2xl font-semibold">No professionals found</h2>
                  <p class="mt-2 max-w-md text-charcoal-soft">
                    Try a different search, category or location.
                  </p>
                  <button type="button" class="btn-primary mt-6" @click="clearAll">Show all professionals</button>
                </template>
              </div>

              <div v-if="visible.length < results.length" class="mt-12 flex justify-center">
                <button type="button" class="btn-outline" @click="limit += pageSize">
                  Load more
                  <AppIcon name="chevronDown" :size="16" />
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- phones / tablets: filters drawer -->
        <Teleport to="body">
          <Transition name="drawer">
            <div v-if="filtersOpen" class="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Search and filters">
              <div class="absolute inset-0 bg-[rgba(64,36,51,0.55)]" @click="filtersOpen = false" />
              <div class="drawer-panel absolute inset-y-0 left-0 flex w-[88vw] max-w-sm flex-col bg-white shadow-lift">
                <div class="flex items-center justify-between border-b border-line px-5 py-4">
                  <p class="font-serif text-xl font-semibold text-foreground">Search &amp; filters</p>
                  <button type="button" class="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-rosebg hover:text-primary" aria-label="Close filters" @click="filtersOpen = false">
                    <AppIcon name="close" :size="18" />
                  </button>
                </div>
                <div class="flex-1 overflow-y-auto px-5 py-5">
                  <CatalogFilters
                    :filters="filters"
                    :categories="categoryOptions"
                    :places="locationOptions"
                    :category-total="categoryTotal"
                    :location-total="locationTotal"
                    :has-filters="hasFilters"
                    @update="onFilter"
                    @search="(q) => onFilter({ q })"
                    @clear="clearAll"
                  />
                </div>
                <div class="border-t border-line p-4">
                  <button type="button" class="btn-primary w-full" @click="filtersOpen = false">
                    Show {{ results.length }} {{ results.length === 1 ? 'result' : 'results' }}
                  </button>
                </div>
              </div>
            </div>
          </Transition>
        </Teleport>
      </template>
    </main>

    <AppFooter />
    <AppToast />
  </div>
</template>

<script setup>
import CatalogHero from '~/components/CatalogHero.vue'
import CategoryHero from '~/components/CategoryHero.vue'
import { locations } from '~/data/locations'
import { filterCatalog, sortOptions, catalogLink, normaliseSort, useShuffleSeed } from '~/composables/useCatalog'
import { weddingCategories } from '~/data/weddingCategories'
import { categorySlides, categoryTagline, subcategoryTiles } from '~/composables/useCategoryPage'

// Visiting the catalog counts as having seen the intro, so going back to the
// homepage from here never replays the splash screen.
useSplash().finish()

const route = useRoute()
const router = useRouter()

// Old-style links (/catalog?category=x&sub=y) open the sub-category page.
if (route.query.sub && !route.query.q) {
  await navigateTo(catalogLink({ sub: String(route.query.sub), loc: String(route.query.loc || ''), sort: String(route.query.sort || '') }), { replace: true })
}
const DESKTOP_PAGE_SIZE = 15
const MOBILE_PAGE_SIZE = 6
const pageSize = ref(DESKTOP_PAGE_SIZE)
const limit = ref(DESKTOP_PAGE_SIZE)

// The URL query is the single source of truth, so filtered views can be shared.
const filters = computed(() => ({
  q: String(route.query.q || ''),
  loc: String(route.query.loc || ''),
  category: String(route.query.category || ''),
  sub: String(route.query.sub || ''),
  sort: normaliseSort(String(route.query.sort || 'recommended')),
  // set when a category is picked from the results sidebar (keeps the results view)
  list: String(route.query.list || '')
}))

const activeCategory = computed(() => weddingCategories.find((category) => category.key === filters.value.category) || null)
const activeCategorySlides = computed(() => activeCategory.value ? categorySlides(activeCategory.value.key) : [])
// A category opens as its own page (services + side banners). Vendor profiles
// only show there when the visitor searches or picks a location.
const crumbs = computed(() => {
  if (!activeCategory.value) return filters.value.q ? [{ label: 'Catalog', to: '/catalog' }, { label: `Search: “${filters.value.q}”` }] : [{ label: 'Catalog' }]
  return [{ label: 'Categories', to: '/catalog' }, { label: activeCategory.value.name }]
})
const showListings = computed(() => !activeCategory.value || !!(filters.value.q || filters.value.loc || filters.value.list))
const activeSubcategories = computed(() => activeCategory.value ? subcategoryTiles(activeCategory.value.key) : [])

// If a sub-category has no listings yet, fall back to its whole category
// and tell the user, instead of showing an empty page.
// featured listings first, the rest in a fresh random order on each visit
const seed = useShuffleSeed()
const exact = computed(() => filterCatalog({ ...filters.value, seed: seed.value }))
// e.g. 4 when the rating dropdown is set to '4 stars'
const starFilter = computed(() => (String(filters.value.sort).startsWith('stars-') ? Number(filters.value.sort.split('-')[1]) : 0))
const subFallback = computed(() => !!filters.value.sub && exact.value.length === 0)
const results = computed(() =>
  subFallback.value ? filterCatalog({ ...filters.value, sub: '', seed: seed.value }) : exact.value
)
const visible = computed(() => results.value.slice(0, limit.value))
const hasFilters = computed(() => !!(filters.value.q || filters.value.loc || filters.value.category || filters.value.sub))

const summary = computed(() => {
  const parts = []
  if (filters.value.q) parts.push(`“${filters.value.q}”`)
  if (filters.value.loc) parts.push(`in ${filters.value.loc}`)
  if (activeCategory.value) parts.push(activeCategory.value.name)
  return parts.join(' ')
})

const update = (patch) => {
  // Changing the category clears any sub-category filter.
  const next = { ...filters.value, ...patch }
  if ('category' in patch && !('sub' in patch)) next.sub = ''
  const query = {}
  if (next.q) query.q = next.q
  if (next.loc) query.loc = next.loc
  if (next.category) query.category = next.category
  if (next.sub) query.sub = next.sub
  if (next.sort && next.sort !== 'recommended') query.sort = next.sort
  if (next.list && next.category) query.list = '1'
  limit.value = pageSize.value
  router.replace({ query })
}

// Search box: keep a local draft and push it to the URL after a short pause.
const draftQ = ref(filters.value.q)
watch(() => filters.value.q, (v) => {
  if (v !== draftQ.value) draftQ.value = v
})
let t = null
const debouncedSearch = () => {
  clearTimeout(t)
  t = setTimeout(() => update({ q: draftQ.value.trim() }), 300)
}
const applySearch = () => {
  clearTimeout(t)
  update({ q: draftQ.value.trim() })
}

// ---- results sidebar ----
const filtersOpen = ref(false)
// Picking a category from the sidebar filters the results (instead of opening the category page)
const onFilter = (patch) => {
  if ('category' in patch) patch = { ...patch, list: patch.category ? '1' : '' }
  if ('q' in patch) draftQ.value = patch.q
  update(patch)
}
const countBy = (list, key) => list.reduce((m, item) => ((m[item[key]] = (m[item[key]] || 0) + 1), m), {})
// counts reflect the other active filters (search + location for categories, search + category for locations)
const forCategories = computed(() => filterCatalog({ q: filters.value.q, loc: filters.value.loc }))
const forLocations = computed(() => filterCatalog({ q: filters.value.q, category: filters.value.category }))
const categoryTotal = computed(() => forCategories.value.length)
const locationTotal = computed(() => forLocations.value.length)
const categoryOptions = computed(() => {
  const counts = countBy(forCategories.value, 'categoryKey')
  return weddingCategories.map((c) => ({ key: c.key, name: c.name, count: counts[c.key] || 0 }))
})
const locationOptions = computed(() => {
  const counts = countBy(forLocations.value, 'location')
  const names = [...new Set([...locations, ...Object.keys(counts)])].filter(Boolean)
  return names.map((name) => ({ name, count: counts[name] || 0 })).sort((x, y) => x.name.localeCompare(y.name))
})
const activeFilterCount = computed(() => [filters.value.category, filters.value.loc, filters.value.sort !== 'recommended' ? 1 : ''].filter(Boolean).length)
watch(() => route.fullPath, () => { if (filtersOpen.value && window.innerWidth >= 1024) filtersOpen.value = false })

const clearAll = () => {
  draftQ.value = ''
  update({ q: '', loc: '', category: '', sub: '' })
}

const syncPageSize = () => {
  const nextPageSize = window.innerWidth < 640 ? MOBILE_PAGE_SIZE : DESKTOP_PAGE_SIZE
  if (pageSize.value !== nextPageSize) {
    pageSize.value = nextPageSize
    limit.value = nextPageSize
  }
}

useSeoMeta({
  title: () => activeCategory.value ? `${activeCategory.value.name} – WeddingDirectory` : 'Catalog – WeddingDirectory',
  description: () => activeCategory.value
    ? `Browse ${activeCategory.value.name.toLowerCase()} wedding services and vendors across Sri Lanka.`
    : 'Browse wedding photographers, venues, bridal salons, florists, cakes and more across Sri Lanka.'
})

onMounted(() => {
  syncPageSize()
  window.addEventListener('resize', syncPageSize, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncPageSize)
  clearTimeout(t)
})
</script>

<style scoped>
.sub-tile {
  @apply relative rounded-2xl bg-white p-2 ring-1 ring-charcoal/10 transition duration-300 hover:-translate-y-0.5 hover:shadow-soft hover:ring-rosewood/30;
}
/* sidebar stays in view while scrolling the results */
.catalog-aside {
  position: sticky;
  top: 96px;
  align-self: start;
  max-height: calc(100vh - 112px);
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #ebc8ca transparent;
  /* framed panel so the filters stand apart from the results */
  border-radius: 24px;
  border: 1px solid #ecd9d9;
  border-top: 4px solid #b98278;
  background: linear-gradient(180deg, #fdf3f1 0%, #fffafa 55%, #ffffff 100%);
  box-shadow: 0 18px 40px -26px rgba(64, 36, 51, 0.35);
  padding: 20px 18px 22px;
}
.aside-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 16px;
  margin-bottom: 18px;
  border-bottom: 1px dashed #e4cfcf;
}
.drawer-enter-active,
.drawer-leave-active { transition: opacity 0.3s ease; }
.drawer-enter-active .drawer-panel,
.drawer-leave-active .drawer-panel { transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
.drawer-enter-from,
.drawer-leave-to { opacity: 0; }
.drawer-enter-from .drawer-panel,
.drawer-leave-to .drawer-panel { transform: translateX(-100%); }
.select-pill {
  @apply h-12 w-full cursor-pointer appearance-none rounded-full border border-rosewood/15 bg-white pr-10 text-[15px] text-charcoal shadow-sm outline-none transition focus:border-rosewood/40 focus:ring-4 focus:ring-rosewood/10;
}
</style>
