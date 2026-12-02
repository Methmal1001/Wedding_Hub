<template>
  <!--
    WeddingDirectory emblem – original vector mark.
    Two interlocking wedding rings (rose gold + champagne gold) that weave
    through each other, a royal-wine heart above them, a pair of laurel
    sprigs and an infinity-style flourish for "everlasting love".
  -->
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    :role="title ? 'img' : undefined"
    :aria-hidden="title ? undefined : 'true'"
    :aria-label="title || undefined"
    class="brand-mark shrink-0"
  >
    <defs>
      <linearGradient :id="`${id}-rg`" x1="12" y1="22" x2="40" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#E9B9B5" />
        <stop offset="0.45" stop-color="#B98278" />
        <stop offset="1" stop-color="#8E5C55" />
      </linearGradient>
      <linearGradient :id="`${id}-cg`" x1="26" y1="22" x2="52" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#F6E6C6" />
        <stop offset="0.5" stop-color="#D8B77C" />
        <stop offset="1" stop-color="#B8965A" />
      </linearGradient>
      <linearGradient :id="`${id}-ht`" x1="25" y1="9" x2="39" y2="22" gradientUnits="userSpaceOnUse">
        <stop offset="0" :stop-color="light ? '#F8E8E8' : '#9A4A63'" />
        <stop offset="1" :stop-color="light ? '#D9A5AD' : '#572638'" />
      </linearGradient>
    </defs>

    <!-- laurel sprigs -->
    <g :stroke="leaf" stroke-width="1.1" stroke-linecap="round" fill="none" opacity="0.95">
      <path d="M21 53c-7.5-3.6-11.2-11-10.6-20.5" />
      <path d="M43 53c7.5-3.6 11.2-11 10.6-20.5" />
    </g>
    <g :fill="leaf" opacity="0.9">
      <ellipse cx="11.2" cy="35" rx="1.5" ry="3.3" transform="rotate(-18 11.2 35)" />
      <ellipse cx="12.6" cy="42" rx="1.5" ry="3.3" transform="rotate(-38 12.6 42)" />
      <ellipse cx="16.6" cy="48.2" rx="1.5" ry="3.2" transform="rotate(-58 16.6 48.2)" />
      <ellipse cx="52.8" cy="35" rx="1.5" ry="3.3" transform="rotate(18 52.8 35)" />
      <ellipse cx="51.4" cy="42" rx="1.5" ry="3.3" transform="rotate(38 51.4 42)" />
      <ellipse cx="47.4" cy="48.2" rx="1.5" ry="3.2" transform="rotate(58 47.4 48.2)" />
    </g>

    <!-- infinity flourish -->
    <path
      d="M22 55.2c3.4-2.6 6.4-2.6 10 0s6.6 2.6 10 0"
      :stroke="leaf"
      stroke-width="1"
      stroke-linecap="round"
      opacity="0.85"
    />

    <!-- rings: right ring passes over the left at the top, under it at the bottom -->
    <circle cx="26.5" cy="36" r="11" :stroke="`url(#${id}-rg)`" stroke-width="2.6" />
    <circle cx="37.5" cy="36" r="11" :stroke="`url(#${id}-cg)`" stroke-width="2.6" />
    <!-- weave: lift a short arc of the left ring back over the right ring -->
    <path d="M34.93 43.07A11 11 0 0 1 28.41 46.83" :stroke="knock" stroke-width="5" stroke-linecap="butt" />
    <path d="M34.93 43.07A11 11 0 0 1 28.41 46.83" :stroke="`url(#${id}-rg)`" stroke-width="2.6" stroke-linecap="round" />
    <!-- fine highlights on the metal -->
    <path d="M19.2 29.6a9 9 0 0 1 5.2-3.4" stroke="#fff" stroke-opacity="0.65" stroke-width="0.8" stroke-linecap="round" />
    <path d="M41.6 27.4a9 9 0 0 1 3.8 2.6" stroke="#fff" stroke-opacity="0.6" stroke-width="0.8" stroke-linecap="round" />

    <!-- heart -->
    <path
      d="M32 22c-4.8-3.2-6.6-5.7-6.6-8 0-2.1 1.6-3.7 3.6-3.7 1.3 0 2.4.7 3 1.8.6-1.1 1.7-1.8 3-1.8 2 0 3.6 1.6 3.6 3.7 0 2.3-1.8 4.8-6.6 8Z"
      :fill="`url(#${id}-ht)`"
    />
    <path d="M28.4 13.2c.3-.8 1-1.3 1.8-1.4" stroke="#fff" stroke-opacity="0.7" stroke-width="0.7" stroke-linecap="round" />

    <!-- sparkle -->
    <path d="M41.6 9.2l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z" :fill="light ? '#F0DFC0' : '#D8B77C'" />
  </svg>
</template>

<script setup>
const props = defineProps({
  size: { type: [Number, String], default: 44 },
  // light = for dark backgrounds
  light: { type: Boolean, default: false },
  // colour of the surface behind the mark (used to "cut" the ring weave)
  knockout: { type: String, default: '' },
  title: { type: String, default: '' }
})
const id = `wh${useId().replace(/[^a-zA-Z0-9]/g, '')}`
const leaf = computed(() => (props.light ? '#F0DFC0' : '#C4A267'))
const knock = computed(() => props.knockout || (props.light ? '#402433' : '#FFFFFF'))
</script>
