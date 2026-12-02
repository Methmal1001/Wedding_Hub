<template>
  <!-- Catalog sidebar: search, sort, category and location filters (used on desktop and in the mobile drawer) -->
  <div class="catalog-filters text-[14px]">
    <!-- Search -->
    <section>
      <h3 class="filter-title"><AppIcon name="search" :size="13" class="filter-ico" />Search</h3>
      <form class="relative mt-3" role="search" @submit.prevent="$emit('search', draft.trim())">
        <label :for="`${uid}-q`" class="sr-only">Search vendors, services or areas</label>
        <AppIcon name="search" :size="17" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <input
          :id="`${uid}-q`"
          v-model="draft"
          type="search"
          placeholder="Search vendors, services or areas"
          class="h-11 w-full rounded-xl border border-field bg-white pl-10 pr-3 text-[14px] text-foreground outline-none transition placeholder:text-faint focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          @input="onType"
        >
      </form>
    </section>

    <!-- Sort -->
    <section class="filter-section">
      <h3 class="filter-title"><AppIcon name="star" :size="13" class="filter-ico" />Sort by</h3>
      <div class="relative mt-3">
        <label :for="`${uid}-sort`" class="sr-only">Sort results</label>
        <select
          :id="`${uid}-sort`"
          :value="filters.sort"
          class="h-11 w-full cursor-pointer appearance-none rounded-xl border border-field bg-white pl-3.5 pr-9 text-[14px] text-foreground outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          @change="$emit('update', { sort: $event.target.value })"
        >
          <option v-for="s in sortOptions" :key="s.value" :value="s.value">{{ s.label }}</option>
        </select>
        <AppIcon name="chevronDown" :size="15" class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
      </div>
    </section>

    <!-- Category -->
    <section class="filter-section">
      <h3 class="filter-title"><AppIcon name="layers" :size="13" class="filter-ico" />Category</h3>
      <ul class="filter-list mt-2" role="list">
        <li>
          <button type="button" class="filter-item" :class="{ 'is-on': !filters.category }" :aria-pressed="!filters.category" @click="$emit('update', { category: '' })">
            <span>All categories</span>
            <span class="filter-count">{{ categoryTotal }}</span>
          </button>
        </li>
        <li v-for="c in categories" :key="c.key">
          <button
            type="button"
            class="filter-item"
            :class="{ 'is-on': filters.category === c.key, 'is-empty': !c.count }"
            :aria-pressed="filters.category === c.key"
            @click="$emit('update', { category: c.key })"
          >
            <span class="truncate">{{ c.name }}</span>
            <span class="filter-count">{{ c.count }}</span>
          </button>
        </li>
      </ul>
    </section>

    <!-- Location -->
    <section class="filter-section">
      <h3 class="filter-title"><AppIcon name="pin" :size="13" class="filter-ico !text-green-600" />Location</h3>
      <ul class="filter-list mt-2" role="list">
        <li>
          <button type="button" class="filter-item" :class="{ 'is-on': !filters.loc }" :aria-pressed="!filters.loc" @click="$emit('update', { loc: '' })">
            <span>All locations</span>
            <span class="filter-count">{{ locationTotal }}</span>
          </button>
        </li>
        <li v-for="l in places" :key="l.name">
          <button
            type="button"
            class="filter-item"
            :class="{ 'is-on': filters.loc === l.name, 'is-empty': !l.count }"
            :aria-pressed="filters.loc === l.name"
            @click="$emit('update', { loc: l.name })"
          >
            <span class="truncate">{{ l.name }}</span>
            <span class="filter-count">{{ l.count }}</span>
          </button>
        </li>
      </ul>
    </section>

    <button v-if="hasFilters" type="button" class="btn-outline mt-7 !min-h-[42px] w-full text-[13px]" @click="$emit('clear')">
      <AppIcon name="refresh" :size="15" />
      Clear all filters
    </button>
  </div>
</template>

<script setup>
import { sortOptions } from '~/composables/useCatalog'

const props = defineProps({
  filters: { type: Object, required: true },
  categories: { type: Array, required: true }, // [{ key, name, count }]
  places: { type: Array, required: true }, // [{ name, count }]
  categoryTotal: { type: Number, default: 0 },
  locationTotal: { type: Number, default: 0 },
  hasFilters: { type: Boolean, default: false }
})
const emit = defineEmits(['update', 'search', 'clear'])
const uid = `cf${useId().replace(/[^a-zA-Z0-9]/g, '')}`

// Local search draft, pushed to the page after a short pause while typing
const draft = ref(props.filters.q || '')
watch(() => props.filters.q, (v) => { if (v !== draft.value.trim()) draft.value = v || '' })
let timer = null
const onType = () => {
  clearTimeout(timer)
  timer = setTimeout(() => emit('search', draft.value.trim()), 300)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<style scoped>
.filter-title {
  @apply flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-plum;
}
.filter-ico {
  @apply text-rosegold-dark;
}
.filter-section {
  @apply mt-6 border-t border-line pt-5;
}
/* long lists scroll inside the sidebar, like a directory index */
.filter-list {
  @apply max-h-[260px] space-y-0.5 overflow-y-auto rounded-xl bg-white p-1.5 ring-1 ring-line;
  scrollbar-width: thin;
  scrollbar-color: #d9a5ad transparent;
}
.filter-item {
  @apply flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left text-body transition-colors hover:bg-rosebg hover:text-primary;
}
.filter-item.is-on {
  @apply bg-rosebg font-semibold text-primary shadow-[inset_3px_0_0_#713449];
}
.filter-item.is-empty {
  @apply text-faint;
}
.filter-count {
  @apply shrink-0 text-[12px] font-normal text-muted;
}
.filter-item.is-on .filter-count {
  @apply text-primary;
}
</style>
