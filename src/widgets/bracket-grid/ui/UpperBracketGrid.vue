<script setup lang="ts">
import { computed } from 'vue'
import type { Match } from '@/entities/match/model/types'
import MatchCard from '@/widgets/match-card/ui/MatchCard.vue'
import { computeTreeLayout, CARD_W, ROUND_GAP } from '../lib/treeLayout'

const props = defineProps<{ rounds: Match[][] }>()
const emit = defineEmits<{ edit: [match: Match] }>()

const layout = computed(() => computeTreeLayout(props.rounds))
</script>

<template>
  <div v-if="layout" class="overflow-x-auto pb-3 tp-scroll">
    <div class="relative" :style="{ width: layout.totalWidth + 'px', height: layout.totalHeight + 30 + 'px' }">
      <div
        v-for="(col, r) in layout.columns"
        :key="'ul-' + r"
        class="absolute top-0 font-mono text-[11px] uppercase tracking-wide text-ink-muted"
        :style="{ left: col.x + 'px', width: CARD_W + 'px' }"
      >
        {{ rounds[r][0]?.roundLabel }}
      </div>

      <svg class="absolute left-0 pointer-events-none overflow-visible" :style="{ top: '30px' }" :width="layout.totalWidth" :height="layout.totalHeight">
        <g v-for="c in layout.connectors" :key="c.key">
          <line :x1="c.xStart" :y1="c.yTop" :x2="c.xMid" :y2="c.yTop" stroke="#30363d" stroke-width="1.5" stroke-linecap="round" />
          <line :x1="c.xStart" :y1="c.yBottom" :x2="c.xMid" :y2="c.yBottom" stroke="#30363d" stroke-width="1.5" stroke-linecap="round" />
          <line :x1="c.xMid" :y1="c.yTop" :x2="c.xMid" :y2="c.yBottom" stroke="#30363d" stroke-width="1.5" stroke-linecap="round" />
          <line :x1="c.xMid" :y1="c.yNext" :x2="c.xMid + ROUND_GAP / 2" :y2="c.yNext" stroke="#30363d" stroke-width="1.5" stroke-linecap="round" />
        </g>
      </svg>

      <div v-for="(col, r) in layout.columns" :key="'uc-' + r" class="absolute" :style="{ left: col.x + 'px', top: '30px' }">
        <div v-for="cell in col.matches" :key="cell.match.id" class="absolute" :style="{ top: cell.y + 'px' }">
          <MatchCard :match="cell.match" @edit="emit('edit', $event)" />
        </div>
      </div>
    </div>
  </div>
</template>
