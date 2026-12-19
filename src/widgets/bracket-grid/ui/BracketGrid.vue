<script setup lang="ts">
import type { BracketData } from '@/entities/tournament/model/types'
import type { Match } from '@/entities/match/model/types'
import UpperBracketGrid from './UpperBracketGrid.vue'
import LowerBracketGrid from './LowerBracketGrid.vue'
import MatchCard from '@/widgets/match-card/ui/MatchCard.vue'

defineProps<{ bracket: BracketData }>()
const emit = defineEmits<{ edit: [match: Match] }>()
</script>

<template>
  <div class="space-y-10">
    <section>
      <h2 class="flex items-center gap-2 font-semibold text-sm uppercase tracking-wide text-ink-muted mb-4">
        <span class="h-2 w-2 rounded-full bg-brand" />
        Верхняя сетка
      </h2>
      <UpperBracketGrid :rounds="bracket.upperRounds" @edit="emit('edit', $event)" />
    </section>

    <section v-if="bracket.lowerRounds.length">
      <h2 class="flex items-center gap-2 font-semibold text-sm uppercase tracking-wide text-ink-muted mb-4">
        <span class="h-2 w-2 rounded-full bg-ink-faint" />
        Нижняя сетка
      </h2>
      <LowerBracketGrid :rounds="bracket.lowerRounds" @edit="emit('edit', $event)" />
    </section>

    <section v-if="bracket.grandFinal">
      <h2 class="flex items-center gap-2 font-semibold text-sm uppercase tracking-wide text-ink-muted mb-4">
        <span class="h-2 w-2 rounded-full bg-gold" />
        Гранд-финал
      </h2>
      <div class="flex flex-wrap gap-6">
        <MatchCard :match="bracket.grandFinal" @edit="emit('edit', $event)" />
        <MatchCard v-if="bracket.resetMatch" :match="bracket.resetMatch" @edit="emit('edit', $event)" />
      </div>
    </section>
  </div>
</template>
