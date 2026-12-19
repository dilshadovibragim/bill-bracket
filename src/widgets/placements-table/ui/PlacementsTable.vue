<script setup lang="ts">
import { computed } from 'vue'
import { useTournamentStore } from '@/entities/tournament/model/tournamentStore'
import CountryFlag from '@/entities/player/ui/CountryFlag.vue'
import { Medal } from 'lucide-vue-next'

const store = useTournamentStore()

const rows = computed(() =>
  store.players
    .map((player) => ({ player, range: store.placements[player.id] }))
    .filter((r): r is { player: typeof store.players[number]; range: [number, number] } => !!r.range)
    .sort((a, b) => a.range[0] - b.range[0])
)
</script>

<template>
  <div v-if="rows.length" class="rounded-xl border border-canvas-border overflow-hidden">
    <div class="bg-canvas-panel px-4 py-2.5 flex items-center gap-2 border-b border-canvas-border">
      <Medal :size="14" class="text-gold" />
      <h3 class="font-semibold text-sm text-ink-primary">Итоговые места</h3>
    </div>
    <div class="divide-y divide-canvas-border/70 max-h-72 overflow-y-auto tp-scroll">
      <div v-for="{ player, range } in rows" :key="player.id" class="flex items-center justify-between px-4 py-2 text-sm">
        <span class="flex items-center gap-2 min-w-0">
          <CountryFlag :country="player.country" />
          <span class="truncate text-ink-primary">{{ player.name }}</span>
        </span>
        <span
          class="font-mono text-xs px-2 py-0.5 rounded-full shrink-0"
          :class="range[0] === 1 ? 'bg-gold-soft text-gold' : range[0] === 2 ? 'bg-white/10 text-ink-primary' : 'bg-white/5 text-ink-muted'"
        >
          {{ range[0] === range[1] ? `место ${range[0]}` : `место ${range[0]}-${range[1]}` }}
        </span>
      </div>
    </div>
  </div>
</template>
