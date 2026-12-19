<script setup lang="ts">
import type { CountryCode } from '../model/types'

withDefaults(
  defineProps<{
    country: CountryCode
    size?: 'sm' | 'md'
  }>(),
  { size: 'sm' }
)
</script>

<template>
  <span
    class="inline-flex items-center justify-center overflow-hidden rounded-[2px] ring-1 ring-black/40 shrink-0 align-middle"
    :class="size === 'md' ? 'w-6 h-4' : 'w-[18px] h-3'"
  >
    <svg v-if="country === 'uz'" viewBox="0 0 30 20" class="w-full h-full" preserveAspectRatio="none">
      <rect width="30" height="20" fill="#fff" />
      <rect width="30" height="6.2" fill="#0099B5" />
      <rect width="30" height="1" y="6.2" fill="#CE1126" />
      <rect width="30" height="6.2" y="7.2" fill="#fff" />
      <rect width="30" height="1" y="13.4" fill="#CE1126" />
      <rect width="30" height="6.2" y="13.8" fill="#1EB53A" />
      <circle cx="6.2" cy="3.4" r="2.5" fill="#fff" />
      <circle cx="7" cy="3.4" r="2.1" fill="#0099B5" />
    </svg>
    <svg v-else-if="country === 'ru'" viewBox="0 0 30 20" class="w-full h-full" preserveAspectRatio="none">
      <rect width="30" height="20" fill="#fff" />
      <rect width="30" height="13.4" y="6.6" fill="#0039A6" />
      <rect width="30" height="6.6" y="13.4" fill="#D52B1E" />
    </svg>
    <svg v-else viewBox="0 0 30 20" class="w-full h-full" preserveAspectRatio="none">
      <rect width="30" height="20" fill="#fff" />
      <rect x="12" width="6" height="20" fill="#CE1124" />
      <rect y="7" width="30" height="6" fill="#CE1124" />
    </svg>
  </span>
</template>
