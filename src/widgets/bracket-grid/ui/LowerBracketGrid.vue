<script setup lang="ts">
import type { Match } from '@/entities/match/model/types'
import MatchCard from '@/widgets/match-card/ui/MatchCard.vue'

defineProps<{ rounds: Match[][] }>()
const emit = defineEmits<{ edit: [match: Match] }>()
</script>

<template>
  <div class="overflow-x-auto pb-3 tp-scroll">
    <div class="flex gap-9 min-w-max px-0.5">
      <div v-for="(round, rIdx) in rounds" :key="rIdx" class="flex flex-col">
        <p class="font-mono text-[11px] uppercase tracking-wide text-ink-muted mb-3">
          {{ round[0]?.roundLabel }}
        </p>
        <div class="flex flex-col gap-4 justify-center flex-1">
          <MatchCard v-for="match in round" :key="match.id" :match="match" @edit="emit('edit', $event)" />
        </div>
      </div>
    </div>
  </div>
</template>
