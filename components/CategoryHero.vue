<template>
  <!-- Rotating main banner for a category page -->
  <section
    class="category-hero banner-wide mx-auto w-full max-w-[2000px] relative isolate overflow-hidden bg-rosewood-900 text-white"
    aria-roledescription="carousel"
    :aria-label="`${title} banner`"
    @mouseenter="pause"
    @mouseleave="resume"
    @focusin="pause"
    @focusout="resume"
  >
    <!-- Slides (cross-fade; wide banner photos, never zoomed so they stay sharp) -->
    <div
      v-for="(s, i) in slides"
      :key="s.image + i"
      class="slide absolute inset-0 -z-10"
      :class="{ 'is-active': i === index }"
      role="group"
      aria-roledescription="slide"
      :aria-label="`${i + 1} of ${slides.length}`"
      :aria-hidden="i !== index"
    >
      <img
        :src="bannerAt(i, offset).src"
        alt=""
        class="h-full w-full object-cover"
        :style="{ objectPosition: bannerAt(i, offset).pos }"
        width="2000"
        height="624"
        :fetchpriority="i === 0 ? 'high' : 'low'"
        :loading="i === 0 ? 'eager' : 'lazy'"
      >
    </div>
    <!-- phones/tablets: full tint so the text reads; large screens: only the text side -->
    <div aria-hidden="true" class="absolute inset-0 -z-10 bg-gradient-to-r from-rosewood-900/90 via-rosewood-900/60 to-rosewood-900/10 lg:hidden" />
    <div aria-hidden="true" class="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-rosewood-900/70 to-transparent lg:hidden" />
    <div aria-hidden="true" class="banner-text-tint absolute inset-0 -z-10 hidden lg:block" />

    <div class="container-site flex min-h-[360px] flex-col justify-center py-12 sm:min-h-[420px] lg:py-8">
      <p class="text-[11px] font-medium uppercase tracking-[0.32em] text-gold-light">
        {{ eyebrow || `${category.vendorCount}+ vendors · ${category.subcategories.length} ${category.subcategories.length === 1 ? 'service' : 'services'}` }}
      </p>
      <h1 class="mt-3 max-w-3xl font-serif text-[2.5rem] font-semibold leading-[1.05] sm:text-[3.25rem] lg:max-w-[46%] lg:text-[3.4rem] xl:text-[4rem]">
        {{ title }}
      </h1>
      <p v-if="tagline" class="mt-3 font-decorative italic text-3xl leading-none text-blush sm:text-4xl">{{ tagline }}</p>

      <!-- Changing headline for the current slide -->
      <div class="relative mt-6 h-14 max-w-xl overflow-hidden sm:h-8 lg:mt-4 lg:h-14 lg:max-w-[44%] xl:h-8" aria-live="polite">
        <Transition name="headline">
          <p :key="index" class="absolute inset-x-0 top-0 flex items-start gap-2.5 text-[15px] text-white/90 sm:text-base">
            <AppIcon name="sparkles" :size="18" class="mt-0.5 shrink-0 text-gold-light" />
            {{ slides[index]?.headline }}
          </p>
        </Transition>
      </div>

      <!-- Controls -->
      <div v-if="slides.length > 1" class="mt-6 flex items-center gap-4">
        <button type="button" class="hero-arrow" aria-label="Previous banner" @click="prev">
          <AppIcon name="arrowRight" :size="16" class="rotate-180" />
        </button>
        <div class="flex items-center gap-2">
          <button
            v-for="(s, i) in slides"
            :key="`dot${i}`"
            type="button"
            class="dot"
            :class="{ 'is-on': i === index }"
            :aria-label="`Show banner ${i + 1}`"
            :aria-current="i === index"
            @click="go(i)"
          >
            <span v-if="i === index" :key="tick" class="dot-fill" :class="{ 'is-paused': paused }" :style="{ animationDuration: INTERVAL + 'ms' }" />
          </button>
        </div>
        <button type="button" class="hero-arrow" aria-label="Next banner" @click="next">
          <AppIcon name="arrowRight" :size="16" />
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { catalogLink } from '~/composables/useCatalog'
import { bannerAt } from '~/data/banners'
import { weddingCategories } from '~/data/weddingCategories'

const props = defineProps({
  category: { type: Object, required: true },
  slides: { type: Array, required: true },
  tagline: { type: String, default: '' },
  // Set on a sub-category page: becomes the title, and the category joins the breadcrumb.
  sub: { type: String, default: '' },
  eyebrow: { type: String, default: '' }
})

const title = computed(() => props.sub || props.category.name)
// each category (and each of its services) starts on a different banner photo
const offset = computed(() => Math.max(0, weddingCategories.findIndex((c) => c.key === props.category.key)) + (props.sub ? props.category.subcategories.indexOf(props.sub) + 1 : 0))

const INTERVAL = 5500
const { index, tick, paused, go, next, prev, pause, resume } = useRotator(computed(() => props.slides.length), INTERVAL)
</script>

<style scoped>
.slide {
  opacity: 0;
  transition: opacity 1.1s ease;
}
.slide.is-active {
  opacity: 1;
}

.hero-arrow {
  @apply grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur transition hover:bg-white hover:text-rosewood-800;
}
.dot {
  @apply relative h-1.5 w-6 overflow-hidden rounded-full bg-white/30 transition-all duration-300 hover:bg-white/60;
}
.dot.is-on {
  @apply w-12 bg-white/30;
}
.dot-fill {
  position: absolute;
  inset: 0;
  transform-origin: left;
  background: #F0DFC0;
  animation-name: dot-progress;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}
.dot-fill.is-paused {
  animation-play-state: paused;
}
@keyframes dot-progress {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

.headline-enter-active,
.headline-leave-active {
  transition: opacity 0.5s ease, transform 0.5s ease;
}
.headline-enter-from {
  opacity: 0;
  transform: translateY(14px);
}
.headline-leave-to {
  opacity: 0;
  transform: translateY(-14px);
}

@media (prefers-reduced-motion: reduce) {
  .slide {
    transition: none;
  }
  .dot-fill {
    animation: none;
    transform: none;
  }
}
</style>
