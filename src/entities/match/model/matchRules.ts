import type { BoFormat } from './types'

/**
 * Regulation: BO7 for First Round, Round 2 and 1/16; BO9 from 1/8 through
 * the Final. We key this off "rounds remaining until the final" so it
 * works for any bracket size — the last 4 rounds (1/8, 1/4, Semi-final,
 * Final) are always BO9, everything earlier is BO7.
 */
export function boFormatForUpperRound(roundIndex: number, totalRounds: number): BoFormat {
  const remaining = totalRounds - roundIndex // 1 = Final, 2 = Semi, 3 = 1/4, 4 = 1/8...
  return remaining <= 4 ? 9 : 7
}

/** Lower bracket mirrors the same "closer to the final = higher stakes" rule. */
export function boFormatForLowerRound(roundIndex: number, totalLowerRounds: number): BoFormat {
  const remaining = totalLowerRounds - roundIndex
  return remaining <= 4 ? 9 : 7
}

export function upperRoundLabel(matchCount: number, roundIndex: number): string {
  if (matchCount === 1) return 'Финал'
  if (matchCount === 2) return 'Полуфинал'
  if (matchCount === 4) return '1/4'
  if (matchCount === 8) return '1/8'
  if (matchCount === 16) return '1/16'
  if (matchCount === 32) return '1/32'
  return roundIndex === 0 ? 'Первый тур' : `Тур ${roundIndex + 1}`
}

export function lowerRoundLabel(roundIndex: number, totalLowerRounds: number): string {
  if (roundIndex === totalLowerRounds - 1) return 'Финал нижней сетки'
  const stage = Math.floor(roundIndex / 2) + 1
  const isMinor = roundIndex % 2 === 0
  return isMinor ? `Нижняя ${stage}-раунд` : `Нижняя ${stage}-раунд (продолжение)`
}
