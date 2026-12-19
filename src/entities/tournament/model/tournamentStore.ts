import { defineStore } from 'pinia'
import type { TournamentState } from './types'
import { computePlacements } from './placements'
import { generateDoubleEliminationBracket } from '@/features/generate-bracket/model/bracketGenerator'
import { submitMatchResult, validateScore, type ScoreSubmission } from '@/processes/bracket-progression/model/progressionEngine'
import { samplePlayers } from '@/shared/lib/sampleData'
import { createId } from '@/shared/lib/id'
import type { Match } from '@/entities/match/model/types'

function allMatchesOf(state: TournamentState): Match[] {
  if (!state.bracket) return []
  return [
    ...state.bracket.upperRounds.flat(),
    ...state.bracket.lowerRounds.flat(),
    ...(state.bracket.grandFinal ? [state.bracket.grandFinal] : []),
    ...(state.bracket.resetMatch ? [state.bracket.resetMatch] : []),
  ]
}

export const useTournamentStore = defineStore('tournament', {
  state: (): TournamentState => ({
    id: createId('trn'),
    name: 'BILL4YOU — Double Elimination',
    players: samplePlayers(16),
    bracket: null,
    championId: null,
  }),

  getters: {
    champion(state) {
      if (!state.championId) return null
      return state.players.find((p) => p.id === state.championId) ?? null
    },

    placements(state) {
      return computePlacements(state.bracket, state.players.length)
    },

    matchById: (state) => (matchId: string) => allMatchesOf(state).find((m) => m.id === matchId),
  },

  actions: {
    regenerate(playerCount?: number) {
      const count = playerCount ?? this.players.length
      this.players = samplePlayers(count)
      this.bracket = generateDoubleEliminationBracket(this.players)
      this.championId = null
    },

    generateIfNeeded() {
      if (!this.bracket) {
        this.bracket = generateDoubleEliminationBracket(this.players)
      }
    },

    validate(matchId: string, submission: ScoreSubmission) {
      const match = this.matchById(matchId)
      if (!match) return { message: 'Match not found' }
      return validateScore(match, submission)
    },

    submitResult(matchId: string, submission: ScoreSubmission) {
      if (!this.bracket) return
      const result = submitMatchResult(this.bracket, matchId, submission)
      if (result.championId) this.championId = result.championId
    },

    updateSchedule(matchId: string, patch: { table?: number | null; scheduledAt?: string | null }) {
      const match = this.matchById(matchId)
      if (!match) return
      if (patch.table !== undefined) match.table = patch.table
      if (patch.scheduledAt !== undefined) match.scheduledAt = patch.scheduledAt
    },
  },
})
