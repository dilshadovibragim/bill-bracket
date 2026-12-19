<script setup lang="ts">
defineProps<{ format: 7 | 9 }>()
</script>

<template>
  <span
    class="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-mono font-bold tracking-wide"
    :class="format === 9 ? 'bg-gold-soft text-gold' : 'bg-white/5 text-ink-muted'"
  >
    BO{{ format }}
  </span>
</template>
