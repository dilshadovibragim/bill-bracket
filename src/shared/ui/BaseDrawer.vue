<script setup lang="ts">
defineProps<{ title: string }>()
const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer-fade">
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="emit('close')" />
        <div class="relative w-full max-w-sm rounded-xl bg-canvas-panel border border-canvas-border shadow-card">
          <div class="flex items-center justify-between px-5 py-3.5 border-b border-canvas-border">
            <h2 class="font-semibold text-sm text-ink-primary">{{ title }}</h2>
            <button
              class="grid h-7 w-7 place-items-center rounded-md text-ink-muted hover:bg-white/5 hover:text-ink-primary"
              aria-label="Close"
              @click="emit('close')"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="h-4 w-4">
                <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
              </svg>
            </button>
          </div>
          <div class="p-5">
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 0.15s ease;
}
.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}
</style>
