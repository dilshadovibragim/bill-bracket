import type { Player } from '@/entities/player/model/types'
import type { Match } from '@/entities/match/model/types'
import type { BracketData } from '@/entities/tournament/model/types'
import { BO_TARGET } from '@/entities/match/model/types'
import { createId } from '@/shared/lib/id'

export interface ScoreSubmission {
  scoreA: number | null
  scoreB: number | null
  forfeitA: boolean
  forfeitB: boolean
}

export interface ScoreValidationError {
  message: string
}

/** Pure validation — used by the UI before it ever calls submitResult. */
export function validateScore(match: Match, submission: ScoreSubmission): ScoreValidationError | null {
  if (submission.forfeitA && submission.forfeitB) {
    return { message: 'Both sides cannot forfeit at the same time' }
  }
  if (submission.forfeitA || submission.forfeitB) return null

  const target = BO_TARGET[match.boFormat]
  const a = submission.scoreA ?? 0
  const b = submission.scoreB ?? 0
  if (a === b) return { message: 'A match cannot end in a draw' }
  const max = Math.max(a, b)
  const min = Math.min(a, b)
  if (max !== target || min >= target || min < 0) {
    return { message: `Winner must reach exactly ${target} wins (BO${match.boFormat})` }
  }
  return null
}

function allMatches(bracket: BracketData): Match[] {
  return [
    ...bracket.upperRounds.flat(),
    ...bracket.lowerRounds.flat(),
    ...(bracket.grandFinal ? [bracket.grandFinal] : []),
    ...(bracket.resetMatch ? [bracket.resetMatch] : []),
  ]
}

function findMatch(bracket: BracketData, matchId: string): Match | undefined {
  return allMatches(bracket).find((m) => m.id === matchId)
}

function findByNumber(bracket: BracketData, matchNumber: number): Match | undefined {
  return allMatches(bracket).find((m) => m.number === matchNumber)
}

function placeInSlot(match: Match, slot: 'A' | 'B', player: Player): void {
  if (slot === 'A') match.slotA.player = player
  else match.slotB.player = player
}

/** Auto-resolves a lower-bracket match that structurally can only ever
 * receive one real participant (its onlySide), forwarding immediately
 * since no score entry will ever be made for it. */
function resolveOnlySideIfReady(bracket: BracketData, match: Match): void {
  if (!match.onlySide || match.winnerPlayerId) return
  const solo = match.onlySide === 'A' ? match.slotA.player : match.slotB.player
  if (!solo) return
  match.winnerPlayerId = solo.id
  match.status = 'finished'
  match.isBye = true
  if (match.winnerRoute) {
    const dest = findByNumber(bracket, match.winnerRoute.matchNumber)
    if (dest) placeInSlot(dest, match.winnerRoute.slot, solo)
  }
}

export interface SubmitResult {
  championId: string | null
}

/**
 * Applies a validated score to `matchId`, determines winner/loser, and
 * propagates both forward using the match's precomputed routing. Also
 * re-editable: calling this again on an already-finished match simply
 * re-runs propagation with the new winner (later rounds get overwritten).
 */
export function submitMatchResult(bracket: BracketData, matchId: string, submission: ScoreSubmission): SubmitResult {
  const match = findMatch(bracket, matchId)
  if (!match || !match.slotA.player || !match.slotB.player) return { championId: null }

  match.slotA.score = submission.forfeitA ? null : submission.scoreA
  match.slotB.score = submission.forfeitB ? null : submission.scoreB
  match.slotA.isForfeit = submission.forfeitA
  match.slotB.isForfeit = submission.forfeitB
  match.status = 'finished'

  const aWins = submission.forfeitB || (submission.scoreA ?? 0) > (submission.scoreB ?? 0)
  const winner = aWins ? match.slotA.player : match.slotB.player
  const loser = aWins ? match.slotB.player : match.slotA.player
  match.winnerPlayerId = winner.id

  // --- Grand final / reset special-cases ---
  if (match.bracket === 'grand_final') {
    if (!bracket.resetMatch && match === bracket.grandFinal) {
      if (winner.id === bracket.grandFinal.slotA.player?.id) {
        match.eliminationRange = [2, 2] // WB champion won outright — LB champion is runner-up
        return { championId: winner.id }
      }
      // LB champion beat the WB champion once — bracket reset required.
      bracket.resetMatch = {
        id: createId('match'),
        number: match.number + 0.5, // cosmetic, keeps ordering readable
        bracket: 'grand_final',
        round: 2,
        roundLabel: 'Гранд-финал (реванш)',
        boFormat: match.boFormat,
        table: match.table,
        scheduledAt: match.scheduledAt,
        slotA: { player: bracket.grandFinal.slotA.player, score: null, isForfeit: false },
        slotB: { player: bracket.grandFinal.slotB.player, score: null, isForfeit: false },
        winnerPlayerId: null,
        status: 'ready',
        isBye: false,
        winnerRoute: null,
        loserRoute: null,
        eliminationRange: [2, 2],
      }
      return { championId: null }
    }
    if (bracket.resetMatch && match.id === bracket.resetMatch.id) {
      return { championId: winner.id }
    }
  }

  // --- Winner advances via precomputed route ---
  if (match.winnerRoute) {
    const dest = findByNumber(bracket, match.winnerRoute.matchNumber)
    if (dest) {
      placeInSlot(dest, match.winnerRoute.slot, winner)
      resolveOnlySideIfReady(bracket, dest)
    }
  } else if (match.bracket === 'upper' && !bracket.grandFinal) {
    // Trivial 2-3 player bracket: the upper-bracket final IS the whole tournament.
    return { championId: winner.id }
  }

  // --- Loser drops into the lower bracket (upper-bracket matches only) ---
  if (match.bracket === 'upper' && match.loserRoute && !match.isBye) {
    const dest = findByNumber(bracket, match.loserRoute.matchNumber)
    if (dest) {
      placeInSlot(dest, match.loserRoute.slot, loser)
      resolveOnlySideIfReady(bracket, dest)
    }
  }

  return { championId: null }
}
