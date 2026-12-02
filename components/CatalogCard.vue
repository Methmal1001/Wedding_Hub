<template>
  <article
    v-if="compact"
    class="group relative flex h-full flex-col items-center rounded-2xl p-4 text-center shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-5"
    :class="item.featured ? 'featured-card' : 'bg-white ring-1 ring-line hover:ring-blush-dark'"
  >
    <button
      type="button"
      class="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-rose-50 text-rose-500 transition hover:scale-110 hover:bg-rose-500 hover:text-white"
      :aria-pressed="fav"
      :aria-label="fav ? `Remove ${item.name} from favourites` : `Save ${item.name} to favourites`"
      @click="toggleFavourite(item)"
    >
      <AppIcon :key="String(fav)" name="heart" :size="17" :filled="fav" :class="{ 'animate-heart-pop': fav }" />
    </button>

    <NuxtLink :to="listingLink(item)" class="flex h-full w-full flex-col items-center rounded-xl focus-visible:outline-none">
      <span class="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-rosewood-50 ring-4 ring-white shadow-soft sm:h-24 sm:w-24">
        <img
          v-if="logoImage"
          :src="logoImage"
          :alt="`${item.name} logo`"
          loading="lazy"
          class="h-full w-full object-cover"
        >
        <span
          v-else
          class="font-serif text-2xl font-semibold tracking-wide text-rosewood"
          aria-hidden="true"
        >
          {{ initials }}
        </span>
        <span
          v-if="item.verified"
          class="absolute -bottom-0.5 -right-0.5 grid h-6 w-6 place-items-center rounded-full bg-white text-emerald-600 shadow ring-1 ring-emerald-100"
          title="Verified by WeddingDirectory"
          aria-label="Verified listing"
        >
          <AppIcon name="verified" :size="15" />
        </span>
      </span>
      <!-- paid featured placement: gold ribbon on the avatar's lower edge -->
      <FeaturedMark v-if="item.featured" small class="relative z-10 -mt-3" />
      <h3 class="mt-3min-h-10 w-full font-serif text-lg font-semibold leading-snug text-charcoal transition-colors group-hover:text-rosewood sm:mt-4 sm:min-h-12 sm:text-xl">
        {{ item.name }}
      </h3>
      <p v-if="category" class="mt-1 line-clamp-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-rosegold-dark">{{ category }}</p>
      <p
        v-if="item.rating"
        class="mt-2 flex items-center justify-center gap-1 text-xs text-charcoal-soft"
        :aria-label="`Rated ${item.rating.toFixed(1)} out of 5${item.reviews ? `, ${item.reviews} reviews` : ''}`"
      >
        <AppIcon name="star" :size="14" filled class="text-star" />
        <span class="font-semibold text-charcoal">{{ item.rating.toFixed(1) }}</span>
        <span v-if="item.reviews">({{ item.reviews }})</span>
      </p>
      <p v-else class="mt-2 text-xs text-charcoal-soft">No ratings yet</p>
      <p class="mt-2 flex items-center justify-center gap-1.5 text-xs leading-snug text-charcoal-soft sm:text-sm">
        <AppIcon name="pin" :size="14" class="shrink-0 text-green-600" />
        <span>{{ item.area || item.location }}</span>
      </p>
    </NuxtLink>
  </article>

  <article
    v-else
    class="group relative flex h-full flex-col rounded-[28px] p-2.5 shadow-soft transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift"
    :class="item.featured ? 'featured-card' : 'bg-white ring-1 ring-rosewood/5'"
  >
    <FeaturedMark v-if="item.featured" class="absolute left-5 top-5 z-10" />
    <!-- Three-photo collage -->
    <div class="relative grid grid-cols-3 gap-1.5 overflow-hidden rounded-[22px]">
      <div v-for="(src, i) in item.gallery" :key="src" class="aspect-[4/5] overflow-hidden" :class="tileRadius(i)">
        <img
          :src="src"
          :alt="`${item.name} – ${item.sub} photo ${i + 1}`"
          loading="lazy"
          class="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
        >
      </div>

      <button
        type="button"
        class="absolute right-2.5 top-2.5 grid h-9 w-9 place-items-center rounded-full backdrop-blur transition-all duration-300 hover:scale-110"
        :class="fav ? 'bg-white text-rose-600 ring-1 ring-rose-200' : 'bg-white/90 text-rose-500 hover:bg-white'"
        :aria-pressed="fav"
        :aria-label="fav ? `Remove ${item.name} from favourites` : `Save ${item.name} to favourites`"
        @click="toggleFavourite(item)"
      >
        <AppIcon :key="String(fav)" name="heart" :size="16" :filled="fav" :class="{ 'animate-heart-pop': fav }" />
      </button>
    </div>

    <!-- Avatar (or monogram logo) overlapping the collage -->
    <div class="relative -mt-10 flex justify-center">
      <div class="relative">
        <img
          v-if="item.avatar"
          :src="item.avatar"
          :alt="`${item.owner}, ${item.name}`"
          loading="lazy"
          class="h-20 w-20 rounded-full object-cover shadow-soft ring-4 ring-white transition-transform duration-500 group-hover:scale-105"
        >
        <span
          v-else
          class="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-rosewood to-rosewood-800 font-serif text-2xl font-semibold tracking-wide text-white shadow-soft ring-4 ring-white transition-transform duration-500 group-hover:scale-105"
          aria-hidden="true"
        >
          {{ initials }}
        </span>
        <span
          v-if="item.verified"
          class="absolute -right-0.5 bottom-0.5 grid h-6 w-6 place-items-center rounded-full bg-white text-emerald-600 shadow"
          title="Verified by WeddingDirectory"
        >
          <AppIcon name="verified" :size="16" />
        </span>
      </div>
    </div>

    <!-- Details -->
    <div class="flex flex-1 flex-col items-center px-3 pb-4 pt-3 text-center">
      <h3 class="font-serif text-[1.45rem] font-semibold leading-tight text-charcoal transition-colors group-hover:text-rosewood">
        {{ item.name }}
      </h3>
      <p class="mt-0.5 text-xs text-charcoal-soft">{{ item.owner ? `by ${item.owner}` : category }}</p>

      <p class="mt-2 flex items-center gap-2 text-sm text-charcoal-soft">
        <template v-if="item.rating">
          <span class="flex items-center gap-1 font-semibold text-charcoal">
            <AppIcon name="star" :size="14" filled class="text-star" />
            {{ item.rating.toFixed(1) }}
          </span>
          <span class="text-charcoal-soft/50">•</span>
        </template>
        <span class="flex items-center gap-1">
          <AppIcon name="pin" :size="14" class="text-green-600" />
          {{ item.area || item.location }}
        </span>
      </p>

      <div class="mt-4 flex flex-wrap items-center justify-center gap-2">
        <span class="rounded-full bg-rosewood-50 px-3.5 py-1.5 text-[13px] font-semibold text-rosewood-700 ring-1 ring-rosewood-100">
          {{ item.price }}
        </span>
        <span class="rounded-full px-3.5 py-1.5 text-[13px] text-charcoal-soft ring-1 ring-charcoal/10">
          {{ item.sub }}
        </span>
      </div>

      <NuxtLink
        :to="listingLink(item)"
        class="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-rosewood transition hover:gap-2.5 hover:text-rosewood-800"
      >
        View profile
        <AppIcon name="arrowRight" :size="15" />
      </NuxtLink>
    </div>
  </article>
</template>

<script setup>
import { categoryName } from '~/composables/useCatalog'
import { listingLink } from '~/composables/useListing'

const props = defineProps({
  item: { type: Object, required: true },
  compact: { type: Boolean, default: false }
})
const { isFavourite, toggleFavourite } = useFavourites()
const fav = computed(() => isFavourite(props.item.id))
const category = computed(() => categoryName(props.item.categoryKey))
const logoImage = computed(() => props.item.logo || props.item.avatar || props.item.gallery?.[0] || '')

// Monogram for listings without an owner photo, e.g. "Raja Jewellers" -> "RJ"
const initials = computed(() =>
  props.item.name
    .replace(/\(.*?\)/g, '')
    .split(/\s+/)
    .filter((w) => /^[A-Za-z0-9]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
)

// Small inner gaps; only the outer corners of the collage are rounded.
const tileRadius = (i) => (i === 0 ? 'rounded-l-[22px] rounded-r-md' : i === 2 ? 'rounded-r-[22px] rounded-l-md' : 'rounded-md')
</script>
