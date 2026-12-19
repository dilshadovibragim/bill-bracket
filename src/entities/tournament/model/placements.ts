import type { BracketData, PlacementMap } from './types'

/**
 * Live placement table derived from the CURRENT state of the bracket.
 * We deliberately compute this dynamically (rather than trusting each
 * match's static `eliminationRange` alone) so a placement is only shown
 * once it's actually confirmed by a finished match.
 */
export function computePlacements(bracket: BracketData | null, totalPlayers: number): PlacementMap {
  const placements: PlacementMap = {}
  if (!bracket) return placements

  if (!bracket.grandFinal) {
    const wbFinal = bracket.upperRounds[bracket.upperRounds.length - 1]?.[0]
    if (wbFinal && wbFinal.status === 'finished') {
      const winnerId = wbFinal.winnerPlayerId
      const winner = wbFinal.slotA.player?.id === winnerId ? wbFinal.slotA.player : wbFinal.slotB.player
      const loser = wbFinal.slotA.player?.id === winnerId ? wbFinal.slotB.player : wbFinal.slotA.player
      if (winner) placements[winner.id] = [1, 1]
      if (loser) placements[loser.id] = [2, 2]
    }
    return placements
  }

  let remaining = totalPlayers
  for (const round of bracket.lowerRounds) {
    const relevant = round.filter((m) => m.slotA.player || m.slotB.player)
    const allFinished = relevant.every((m) => m.status === 'finished')
    if (!allFinished) break

    const losers = relevant
      .map((m) => (m.slotA.player?.id === m.winnerPlayerId ? m.slotB.player : m.slotA.player))
      .filter((p): p is NonNullable<typeof p> => !!p)

    if (losers.length > 0) {
      const hi = remaining
      const lo = remaining - losers.length + 1
      losers.forEach((p) => {
        placements[p.id] = [lo, hi]
      })
      remaining -= losers.length
    }
  }

  const finalMatch = bracket.resetMatch ?? bracket.grandFinal
  if (finalMatch.status === 'finished') {
    const winnerId = finalMatch.winnerPlayerId
    const winner = finalMatch.slotA.player?.id === winnerId ? finalMatch.slotA.player : finalMatch.slotB.player
    const loser = finalMatch.slotA.player?.id === winnerId ? finalMatch.slotB.player : finalMatch.slotA.player
    if (winner) placements[winner.id] = [1, 1]
    if (loser) placements[loser.id] = [2, 2]
  }

  return placements
}
