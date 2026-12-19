<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'outline' | 'ghost' | 'danger'
    size?: 'sm' | 'md'
    type?: 'button' | 'submit'
  }>(),
  { variant: 'primary', size: 'md', type: 'button' }
)
</script>

<template>
  <button
    :type="type"
    class="inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-all duration-150 disabled:opacity-40 disabled:pointer-events-none active:scale-[0.98]"
    :class="[
      size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-2 text-sm',
      variant === 'primary' && 'bg-brand text-white hover:bg-brand-hover',
      variant === 'outline' && 'border border-canvas-border text-ink-primary hover:bg-white/5',
      variant === 'ghost' && 'text-ink-muted hover:text-ink-primary hover:bg-white/5',
      variant === 'danger' && 'text-forfeit hover:bg-forfeit/10',
    ]"
  >
    <slot />
  </button>
</template>
