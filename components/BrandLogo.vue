<template>
  <!--
    WeddingDirectory logo
      • default ........ emblem + "WeddingDirectory" wordmark + tagline (dark, for light backgrounds)
      • light .......... light version for dark backgrounds (footer, dark panels)
      • compact ........ emblem only (small screens / tight spaces)
      • size ........... 'sm' | 'md' | 'lg'
    Clicking returns to the top of the home page (unchanged behaviour).
  -->
  <a
    href="/#home"
    class="brand-logo group inline-flex shrink-0 items-center"
    :class="gap"
    aria-label="WeddingDirectory – Where Your Forever Begins (home)"
    @click.prevent="scrollTo('home')"
  >
    <BrandMark
      :size="markSize"
      :light="light"
      :knockout="knockout"
      class="transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105"
    />
    <span v-if="!compact" class="whitespace-nowrap leading-none">
      <span
        class="block font-heading font-semibold tracking-[0.01em]"
        :class="[wordSize, light ? 'text-white' : 'text-plum']"
      >
        Wedding<span class="italic" :class="light ? 'text-champagne-light' : 'text-rosegold'">Directory</span>
      </span>
      <span
        v-if="tagline"
        class="mt-1 block font-body font-medium uppercase"
        :class="[tagSize, light ? 'text-white/65' : 'text-rosegold-dark']"
      >
        Where Your Forever Begins
      </span>
    </span>
  </a>
</template>

<script setup>
const props = defineProps({
  light: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
  tagline: { type: Boolean, default: true },
  size: { type: String, default: 'md' },
  // surface colour behind the logo (keeps the ring weave crisp)
  knockout: { type: String, default: '' }
})
const scrollTo = useScrollTo()

const markSize = computed(() => ({ sm: 34, md: 46, lg: 60 })[props.size] || 46)
const wordSize = computed(() => ({ sm: 'text-[1.35rem]', md: 'text-[1.55rem] sm:text-[1.75rem]', lg: 'text-[2.1rem]' })[props.size])
const tagSize = computed(() => ({ sm: 'text-[7.5px] tracking-[0.26em]', md: 'text-[8px] tracking-[0.28em] sm:text-[8.5px]', lg: 'text-[10px] tracking-[0.3em]' })[props.size])
const gap = computed(() => ({ sm: 'gap-2', md: 'gap-2.5', lg: 'gap-3' })[props.size])
</script>
