<template>
  <!-- Short video clip tile: plays muted on a loop while it is on screen -->
  <button
    ref="root"
    type="button"
    class="group relative block w-full overflow-hidden rounded-2xl bg-[#111] text-left"
    :aria-label="`Play video: ${video.title || 'clip'}${video.duration ? ` (${fmtDuration(video.duration)})` : ''}`"
    @click="$emit('open')"
  >
    <video
      ref="el"
      class="aspect-video h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
      :poster="video.poster"
      :src="src || undefined"
      muted
      loop
      playsinline
      preload="none"
      disablepictureinpicture
      aria-hidden="true"
      tabindex="-1"
    />
    <span class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-transparent" />
    <!-- big play button -->
    <span class="pointer-events-none absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-rosewood shadow-lift backdrop-blur transition duration-300 group-hover:scale-110 group-hover:bg-white" :class="{ 'opacity-0 group-hover:opacity-100': playing }">
      <AppIcon name="play" :size="22" filled class="translate-x-0.5" />
    </span>
    <!-- label -->
    <span class="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 sm:p-4">
      <span class="min-w-0">
        <span class="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white ring-1 ring-white/25 backdrop-blur">
          <AppIcon name="video" :size="12" /> Video
        </span>
        <span v-if="video.title" class="mt-1.5 block truncate text-sm font-medium text-white">{{ video.title }}</span>
      </span>
      <span v-if="video.duration" class="shrink-0 rounded-md bg-black/55 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-white">{{ fmtDuration(video.duration) }}</span>
    </span>
  </button>
</template>

<script setup>
import { resolveVideoSrc, fmtDuration } from '~/composables/useVideoStore'

const props = defineProps({ video: { type: Object, required: true } })
defineEmits(['open'])

const root = ref(null)
const el = ref(null)
const src = ref('')
const playing = ref(false)
let io = null

const play = () => {
  if (!el.value || !src.value) return
  el.value.play().then(() => (playing.value = true)).catch(() => {})
}
const stop = () => {
  el.value?.pause()
  playing.value = false
}

onMounted(async () => {
  src.value = await resolveVideoSrc(props.video)
  if (!src.value) return
  // calm motion setting: show the poster until the visitor opens the clip
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : stop()), { threshold: 0.55 })
  io.observe(root.value)
})
onBeforeUnmount(() => io?.disconnect())
</script>
