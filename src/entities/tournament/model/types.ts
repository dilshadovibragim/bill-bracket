import type { Player } from '@/entities/player/model/types'
import type { Match } from '@/entities/match/model/types'

export interface BracketData {
  upperRounds: Match[][]
  lowerRounds: Match[][]
  grandFinal: Match | null
  resetMatch: Match | null
  slots: number
}

export interface TournamentState {
  id: string
  name: string
  players: Player[]
  bracket: BracketData | null
  championId: string | null
}

/** participantId -> placement range, e.g. { 'p_3': [9, 16] } */
export type PlacementMap = Record<string, [number, number]>
