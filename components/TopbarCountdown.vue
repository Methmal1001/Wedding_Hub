<template>
  <!-- Live countdown to the signed-in couple's wedding day (top bar) -->
  <NuxtLink
    v-if="state === 'countdown'"
    to="/profile"
    class="countdown group flex min-w-0 items-center gap-2 normal-case sm:gap-2.5"
    :aria-label="`${parts.days} days, ${parts.hours} hours and ${parts.mins} minutes until your wedding day`"
  >
    <AppIcon name="heart" :size="13" filled class="heartbeat shrink-0 text-red-500" />
    <span v-if="names" class="hidden truncate font-heading text-[15px] font-semibold italic leading-none tracking-normal text-plum xl:inline">{{ names }}</span>
    <span class="hidden whitespace-nowrap text-[10px] uppercase tracking-[0.2em] text-rosewood-900/75 sm:inline">Your big day in</span>
    <span class="flex items-center gap-1" aria-hidden="true">
      <span class="tile"><span class="num">{{ parts.days }}</span><span class="unit">{{ parts.days === 1 ? 'day' : 'days' }}</span></span>
      <span class="tile"><span class="num">{{ pad(parts.hours) }}</span><span class="unit">h</span></span>
      <span class="sep">:</span>
      <span class="tile"><span class="num">{{ pad(parts.mins) }}</span><span class="unit">m</span></span>
      <span class="sep">:</span>
      <span class="tile tile-sec">
        <span class="relative inline-block h-[14px] w-[15px] overflow-hidden">
          <Transition name="tick">
            <span :key="parts.secs" class="num absolute inset-0 text-center">{{ pad(parts.secs) }}</span>
          </Transition>
        </span>
        <span class="unit">s</span>
      </span>
    </span>
  </NuxtLink>

  <NuxtLink v-else-if="state === 'today'" to="/profile" class="countdown flex items-center gap-2 normal-case">
    <AppIcon name="heart" :size="13" filled class="heartbeat text-red-500" />
    <span class="font-heading text-[15px] font-semibold italic tracking-normal text-plum">Today is your wedding day{{ names ? `, ${names}` : '' }}!</span>
    <AppIcon name="heart" :size="13" filled class="heartbeat text-red-500 [animation-delay:0.4s]" />
  </NuxtLink>

  <NuxtLink v-else-if="state === 'married'" to="/profile" class="countdown flex items-center gap-2 normal-case">
    <AppIcon name="rings" :size="15" class="text-rosegold-dark" />
    <span class="font-heading text-[15px] font-semibold italic tracking-normal text-plum">Happily married</span>
    <span class="tile"><span class="num">{{ parts.days }}</span><span class="unit">{{ parts.days === 1 ? 'day' : 'days' }}</span></span>
  </NuxtLink>

  <!-- couples without a date: invite them to start their countdown -->
  <NuxtLink v-else-if="state === 'invite'" to="/profile" class="countdown invite group flex items-center gap-1.5 uppercase">
    <AppIcon name="calendar" :size="14" />
    Set your wedding date
    <span class="hidden normal-case tracking-normal text-rosewood-900/65 lg:inline">– start your countdown</span>
    <AppIcon name="arrowRight" :size="13" class="transition-transform group-hover:translate-x-0.5" />
  </NuxtLink>
</template>

<script setup>
const { user } = useAuth()

const now = ref(Date.now())
let timer = null
onMounted(() => {
  now.value = Date.now()
  timer = setInterval(() => (now.value = Date.now()), 1000)
})
onBeforeUnmount(() => clearInterval(timer))

const pad = (n) => String(n).padStart(2, '0')
const names = computed(() => {
  const me = (user.value?.name || '').split(' ')[0]
  const partner = (user.value?.partnerName || '').split(' ')[0]
  return me && partner ? `${me} & ${partner}` : ''
})

// Same moment the profile page counts down to: 9:00 am on the wedding day
const target = computed(() => (user.value?.weddingDate ? new Date(`${user.value.weddingDate}T09:00:00`).getTime() : null))
const parts = computed(() => {
  let diff = Math.abs((target.value || 0) - now.value)
  const days = Math.floor(diff / 864e5)
  diff -= days * 864e5
  const hours = Math.floor(diff / 36e5)
  diff -= hours * 36e5
  const mins = Math.floor(diff / 6e4)
  const secs = Math.floor((diff - mins * 6e4) / 1000)
  return { days, hours, mins, secs }
})
const state = computed(() => {
  if (!user.value) return ''
  if (!target.value) return user.value.role === 'couple' ? 'invite' : ''
  const sameDay = new Date(target.value).toDateString() === new Date(now.value).toDateString()
  if (sameDay) return 'today'
  return target.value > now.value ? 'countdown' : 'married'
})
defineExpose({ state })
</script>

<style scoped>
.countdown {
  @apply text-[11px] font-medium text-rosewood-900 transition-colors;
}
.countdown.invite {
  @apply tracking-[0.18em] text-rosewood-900/85 hover:text-rosewood;
}
.tile {
  @apply inline-flex items-baseline gap-[3px] rounded-md bg-white/75 px-1.5 py-[3px] leading-none shadow-[0_1px_2px_rgba(64,36,51,0.12)] ring-1 ring-rosewood/10 transition group-hover:bg-white;
}
.num {
  @apply text-[12px] font-semibold tabular-nums tracking-normal text-plum;
}
.unit {
  @apply text-[9px] font-medium uppercase tracking-[0.08em] text-rosewood-900/60;
}
.sep {
  @apply -mx-0.5 text-[11px] font-semibold text-rosewood-900/40;
}
.tile-sec {
  @apply bg-gradient-to-b from-white to-[#FBEFF0];
}
/* seconds slide up as they change */
.tick-enter-active,
.tick-leave-active {
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease;
}
.tick-enter-from {
  transform: translateY(100%);
  opacity: 0;
}
.tick-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}
.heartbeat {
  animation: heartbeat 1.6s ease-in-out infinite;
}
@keyframes heartbeat {
  0%, 40%, 100% { transform: scale(1); }
  12% { transform: scale(1.28); }
  24% { transform: scale(0.95); }
  32% { transform: scale(1.18); }
}
@media (prefers-reduced-motion: reduce) {
  .heartbeat { animation: none; }
  .tick-enter-active,
  .tick-leave-active { transition: none; }
}
</style>
