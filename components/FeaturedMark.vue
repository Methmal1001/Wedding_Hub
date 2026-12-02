<template>
  <!-- Gold "Featured" mark for paid, time-limited featured placements.
       Positioning classes land on the outer span (the gold layer needs position: relative). -->
  <span class="inline-flex" title="Featured listing">
    <span
      class="lux-gold inline-flex items-center gap-1 rounded-full font-bold uppercase leading-none shadow-sm"
      :class="small ? 'px-2 py-[5px] text-[9.5px] tracking-[0.1em]' : 'px-2.5 py-1.5 text-[10.5px] tracking-[0.12em]'"
    >
      <AppIcon name="crown" :size="small ? 11 : 12" filled />
      Featured
    </span>
  </span>
</template>

<script setup>
defineProps({ small: { type: Boolean, default: false } })
</script>
