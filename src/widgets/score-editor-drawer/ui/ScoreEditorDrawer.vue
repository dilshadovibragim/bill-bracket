<script setup lang="ts">
import type { Match } from '@/entities/match/model/types'
import BaseDrawer from '@/shared/ui/BaseDrawer.vue'
import ScoreEditForm from '@/features/edit-match-score/ui/ScoreEditForm.vue'

defineProps<{ match: Match }>()
const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <BaseDrawer :title="`Матч #${match.number}`" @close="emit('close')">
    <ScoreEditForm :match="match" @done="emit('close')" />
  </BaseDrawer>
</template>
