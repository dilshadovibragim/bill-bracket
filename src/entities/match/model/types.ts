import type { Player } from '@/entities/player/model/types'

export type BracketType = 'upper' | 'lower' | 'grand_final'

export type MatchStatus = 'pending' | 'ready' | 'finished'

/** Best-of format: BO7 = first to 4, BO9 = first to 5. */
export type BoFormat = 7 | 9

export const BO_TARGET: Record<BoFormat, number> = {
  7: 4,
  9: 5,
}

export interface MatchSlot {
  player: Player | null
  score: number | null
  isForfeit: boolean
}

/**
 * A reference to where a match's winner/loser goes next. Precomputed at
 * generation time since the bracket shape is fully deterministic — only
 * the participants and results are dynamic.
 */
export interface RoutingTarget {
  matchId: string
  matchNumber: number
  slot: 'A' | 'B'
}

export interface Match {
  id: string
  number: number // global sequential id, e.g. shown as "#65"
  bracket: BracketType
  round: number // 1-indexed round within its bracket
  roundLabel: string // "1/16", "Yarim final", "Пастки 2-босқич" etc.
  boFormat: BoFormat
  table: number | null
  scheduledAt: string | null // ISO-ish display string, editable
  slotA: MatchSlot
  slotB: MatchSlot
  winnerPlayerId: string | null
  status: MatchStatus
  isBye: boolean

  /** Where the WINNER of this match is routed to next (null = tournament decided here). */
  winnerRoute: RoutingTarget | null
  /** Where the LOSER of this match is routed to (upper bracket only; null in lower bracket/final). */
  loserRoute: RoutingTarget | null
  /** If a loser here is eliminated outright, the placement range they receive. */
  eliminationRange: [number, number] | null
  /**
   * Set only on lower-bracket matches that can structurally ever receive
   * just ONE real participant (because the other structural feeder was a
   * winner-bracket bye). Such a match auto-resolves the instant its one
   * real side arrives — no score entry is ever needed for it.
   */
  onlySide?: 'A' | 'B'
}
