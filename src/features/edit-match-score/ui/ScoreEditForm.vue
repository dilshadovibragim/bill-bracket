<script setup lang="ts">
import type { Match } from '@/entities/match/model/types'
import { useScoreEdit } from '../model/useScoreEdit'
import BaseButton from '@/shared/ui/BaseButton.vue'

const props = defineProps<{ match: Match }>()
const emit = defineEmits<{ done: [] }>()

const { scoreA, scoreB, forfeitA, forfeitB, table, scheduledAt, error, save } = useScoreEdit(props.match)

function onSave() {
  if (save()) emit('done')
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="onSave">
    <div class="grid grid-cols-2 gap-3">
      <label class="block">
        <span class="block text-[11px] font-mono uppercase tracking-wide text-ink-faint mb-1">Стол</span>
        <input
          v-model.number="table"
          type="number"
          min="1"
          class="w-full rounded-md border border-canvas-border bg-canvas px-2.5 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand"
        />
      </label>
      <label class="block">
        <span class="block text-[11px] font-mono uppercase tracking-wide text-ink-faint mb-1">Время</span>
        <input
          v-model="scheduledAt"
          type="text"
          placeholder="12:30"
          class="w-full rounded-md border border-canvas-border bg-canvas px-2.5 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand"
        />
      </label>
    </div>

    <div class="space-y-2.5">
      <div class="flex items-center gap-2">
        <span class="flex-1 text-sm truncate">{{ match.slotA.player?.name }}</span>
        <input
          v-model.number="scoreA"
          type="number"
          min="0"
          :disabled="forfeitA"
          class="w-14 rounded-md border border-canvas-border bg-canvas text-center py-1.5 text-sm font-mono disabled:opacity-30 focus:outline-none focus:ring-1 focus:ring-brand"
        />
        <button
          type="button"
          class="text-[10px] font-mono px-2 py-1.5 rounded-md border"
          :class="forfeitA ? 'bg-forfeit/15 border-forfeit text-forfeit' : 'border-canvas-border text-ink-faint'"
          @click="forfeitA = !forfeitA"
        >
          ТП
        </button>
      </div>
      <div class="flex items-center gap-2">
        <span class="flex-1 text-sm truncate">{{ match.slotB.player?.name }}</span>
        <input
          v-model.number="scoreB"
          type="number"
          min="0"
          :disabled="forfeitB"
          class="w-14 rounded-md border border-canvas-border bg-canvas text-center py-1.5 text-sm font-mono disabled:opacity-30 focus:outline-none focus:ring-1 focus:ring-brand"
        />
        <button
          type="button"
          class="text-[10px] font-mono px-2 py-1.5 rounded-md border"
          :class="forfeitB ? 'bg-forfeit/15 border-forfeit text-forfeit' : 'border-canvas-border text-ink-faint'"
          @click="forfeitB = !forfeitB"
        >
          ТП
        </button>
      </div>
    </div>

    <p v-if="error" class="text-xs text-forfeit">{{ error }}</p>

    <div class="flex justify-end gap-2 pt-1">
      <BaseButton variant="outline" size="sm" type="button" @click="emit('done')">Отмена</BaseButton>
      <BaseButton variant="primary" size="sm" type="submit">Сохранить</BaseButton>
    </div>
  </form>
</template>
