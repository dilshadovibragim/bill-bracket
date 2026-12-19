<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useTournamentStore } from '@/entities/tournament/model/tournamentStore'
import TournamentHeader from '@/widgets/tournament-header/ui/TournamentHeader.vue'
import BracketGrid from '@/widgets/bracket-grid/ui/BracketGrid.vue'
import ScoreEditorDrawer from '@/widgets/score-editor-drawer/ui/ScoreEditorDrawer.vue'
import PlacementsTable from '@/widgets/placements-table/ui/PlacementsTable.vue'
import type { Match } from '@/entities/match/model/types'

const store = useTournamentStore()
onMounted(() => store.generateIfNeeded())

const editingMatch = ref<Match | null>(null)
</script>

<template>
  <div class="min-h-full">
    <TournamentHeader />

    <div class="p-5 space-y-9">
      <BracketGrid v-if="store.bracket" :bracket="store.bracket" @edit="editingMatch = $event" />
      <PlacementsTable />
    </div>

    <ScoreEditorDrawer v-if="editingMatch" :match="editingMatch" @close="editingMatch = null" />
  </div>
</template>
