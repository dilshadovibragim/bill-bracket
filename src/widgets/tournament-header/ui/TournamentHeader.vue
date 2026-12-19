<script setup lang="ts">
import { useTournamentStore } from '@/entities/tournament/model/tournamentStore'
import BaseButton from '@/shared/ui/BaseButton.vue'
import { Trophy, Users, Shuffle } from 'lucide-vue-next'

const store = useTournamentStore()
const SIZE_OPTIONS = [8, 16, 32, 64]

function onSizeChange(e: Event) {
  const size = Number((e.target as HTMLSelectElement).value)
  store.regenerate(size)
}
</script>

<template>
  <div class="border-b border-canvas-border bg-canvas/95 backdrop-blur sticky top-0 z-30">
    <div class="px-5 py-4 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-2.5">
        <div class="grid h-9 w-9 place-items-center rounded-lg bg-brand text-white">
          <Trophy :size="18" />
        </div>
        <div>
          <h1 class="font-bold text-base leading-tight text-ink-primary">{{ store.name }}</h1>
          <p class="text-[11px] text-ink-faint leading-tight">Double Elimination · BILL4YOU style</p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <label class="flex items-center gap-1.5 text-xs text-ink-muted">
          <Users :size="13" />
          <select
            :value="store.players.length"
            class="bg-canvas-panel border border-canvas-border rounded-md px-2 py-1.5 text-xs text-ink-primary focus:outline-none focus:ring-1 focus:ring-brand"
            @change="onSizeChange"
          >
            <option v-for="s in SIZE_OPTIONS" :key="s" :value="s">{{ s }} игроков</option>
          </select>
        </label>

        <BaseButton variant="outline" size="sm" @click="store.regenerate()">
          <Shuffle :size="13" /> Перегенерировать
        </BaseButton>
      </div>
    </div>

    <div v-if="store.champion" class="mx-5 mb-4 rounded-lg border border-gold/30 bg-gold-soft px-4 py-2.5 flex items-center gap-2.5">
      <Trophy :size="20" class="text-gold" />
      <div>
        <p class="text-[10px] font-mono uppercase tracking-wide text-gold/80">Чемпион турнира</p>
        <p class="font-bold text-sm text-ink-primary">{{ store.champion.name }}</p>
      </div>
    </div>
  </div>
</template>
