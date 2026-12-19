import { ref } from 'vue'
import type { Match } from '@/entities/match/model/types'
import { useTournamentStore } from '@/entities/tournament/model/tournamentStore'

export function useScoreEdit(match: Match) {
  const store = useTournamentStore()

  const scoreA = ref(match.slotA.score ?? 0)
  const scoreB = ref(match.slotB.score ?? 0)
  const forfeitA = ref(match.slotA.isForfeit)
  const forfeitB = ref(match.slotB.isForfeit)
  const table = ref<number | null>(match.table)
  const scheduledAt = ref<string | null>(match.scheduledAt)
  const error = ref<string | null>(null)

  function save(): boolean {
    const submission = {
      scoreA: forfeitA.value ? null : Number(scoreA.value),
      scoreB: forfeitB.value ? null : Number(scoreB.value),
      forfeitA: forfeitA.value,
      forfeitB: forfeitB.value,
    }
    const validationError = store.validate(match.id, submission)
    if (validationError) {
      error.value = validationError.message
      return false
    }
    store.updateSchedule(match.id, { table: table.value, scheduledAt: scheduledAt.value })
    store.submitResult(match.id, submission)
    error.value = null
    return true
  }

  return { scoreA, scoreB, forfeitA, forfeitB, table, scheduledAt, error, save }
}
