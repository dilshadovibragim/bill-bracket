<script setup lang="ts">
import { computed } from 'vue'
import type { Match } from '@/entities/match/model/types'
import CountryFlag from '@/entities/player/ui/CountryFlag.vue'
import BoBadge from '@/entities/match/ui/BoBadge.vue'
import { Hash, MapPin, Clock, Pencil, ArrowRightCircle, Ban } from 'lucide-vue-next'

const props = defineProps<{ match: Match }>()
const emit = defineEmits<{ edit: [match: Match] }>()

const canPlay = computed(() => props.match.slotA.player && props.match.slotB.player && !props.match.isBye)
const finished = computed(() => props.match.status === 'finished')
const winnerIsA = computed(() => !!props.match.winnerPlayerId && props.match.slotA.player?.id === props.match.winnerPlayerId)
const winnerIsB = computed(() => !!props.match.winnerPlayerId && props.match.slotB.player?.id === props.match.winnerPlayerId)

const placementLabel = computed(() => {
  if (!props.match.eliminationRange) return null
  const [lo, hi] = props.match.eliminationRange
  return lo === hi ? `место ${lo}` : `место ${lo}-${hi}`
})
</script>

<template>
  <div
    class="relative w-[248px] rounded-lg border border-canvas-border bg-canvas-card shadow-card shrink-0"
    :class="finished ? 'opacity-90' : ''"
  >
    <!-- header -->
    <div class="flex items-center justify-between px-3 pt-2.5 text-[10px] font-mono text-ink-faint">
      <span class="flex items-center gap-1"><Hash :size="10" />{{ match.number }}</span>
      <span v-if="match.table" class="flex items-center gap-1"><MapPin :size="10" />Стол {{ match.table }}</span>
      <span v-if="match.scheduledAt" class="flex items-center gap-1"><Clock :size="10" />{{ match.scheduledAt }}</span>
      <BoBadge :format="match.boFormat" />
    </div>

    <!-- players -->
    <div class="mt-2 divide-y divide-dashed divide-canvas-border">
      <div
        class="flex items-center justify-between gap-2 px-3 py-1.5 transition-colors"
        :class="winnerIsA ? 'bg-brand-soft' : ''"
      >
        <span class="flex items-center gap-1.5 min-w-0">
          <CountryFlag v-if="match.slotA.player" :country="match.slotA.player.country" />
          <span
            class="text-[13px] truncate"
            :class="!match.slotA.player ? 'text-ink-faint italic' : winnerIsA ? 'text-white font-semibold' : 'text-ink-primary'"
          >
            {{ match.slotA.player?.name ?? 'TBD' }}
          </span>
        </span>
        <span v-if="match.slotA.isForfeit" class="flex items-center gap-1 text-[10px] font-mono font-bold text-forfeit shrink-0">
          <Ban :size="11" /> ТП
        </span>
        <span v-else class="font-mono text-sm tabular-nums shrink-0" :class="winnerIsA ? 'text-brand-hover font-bold' : 'text-ink-muted'">
          {{ match.slotA.score ?? '—' }}
        </span>
      </div>
      <div
        class="flex items-center justify-between gap-2 px-3 py-1.5 transition-colors"
        :class="winnerIsB ? 'bg-brand-soft' : ''"
      >
        <span class="flex items-center gap-1.5 min-w-0">
          <CountryFlag v-if="match.slotB.player" :country="match.slotB.player.country" />
          <span
            class="text-[13px] truncate"
            :class="!match.slotB.player ? 'text-ink-faint italic' : winnerIsB ? 'text-white font-semibold' : 'text-ink-primary'"
          >
            {{ match.slotB.player?.name ?? 'TBD' }}
          </span>
        </span>
        <span v-if="match.slotB.isForfeit" class="flex items-center gap-1 text-[10px] font-mono font-bold text-forfeit shrink-0">
          <Ban :size="11" /> ТП
        </span>
        <span v-else class="font-mono text-sm tabular-nums shrink-0" :class="winnerIsB ? 'text-brand-hover font-bold' : 'text-ink-muted'">
          {{ match.slotB.score ?? '—' }}
        </span>
      </div>
    </div>

    <!-- footer: routing + placement -->
    <div class="px-3 py-1.5 border-t border-canvas-border/60 flex items-center justify-between gap-1 text-[9px] font-mono text-ink-faint">
      <span v-if="match.isBye" class="uppercase tracking-wide">bye — авто-переход</span>
      <template v-else>
        <span v-if="match.winnerRoute" class="flex items-center gap-0.5 truncate">
          <ArrowRightCircle :size="10" class="text-brand shrink-0" />победитель на #{{ match.winnerRoute.matchNumber }}
        </span>
        <span v-if="match.loserRoute" class="flex items-center gap-0.5 truncate">
          <ArrowRightCircle :size="10" class="text-forfeit shrink-0" />проигравший на #{{ match.loserRoute.matchNumber }}
        </span>
        <span v-else-if="placementLabel" class="text-gold shrink-0">{{ placementLabel }}</span>
      </template>
    </div>

    <button
      v-if="canPlay"
      type="button"
      class="absolute -top-2 -right-2 grid h-6 w-6 place-items-center rounded-full bg-canvas-panel border border-canvas-border text-ink-muted hover:text-brand-hover hover:border-brand transition-colors"
      @click="emit('edit', match)"
    >
      <Pencil :size="11" />
    </button>
  </div>
</template>
