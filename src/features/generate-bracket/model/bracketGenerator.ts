import type { Player } from '@/entities/player/model/types'
import type { BracketData } from '@/entities/tournament/model/types'
import type { Match, MatchSlot, RoutingTarget, BracketType } from '@/entities/match/model/types'
import {
  boFormatForUpperRound,
  boFormatForLowerRound,
  upperRoundLabel,
  lowerRoundLabel,
} from '@/entities/match/model/matchRules'
import { createId } from '@/shared/lib/id'

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function nextPowerOfTwo(n: number): number {
  let p = 1
  while (p < n) p *= 2
  return p
}

const TABLE_COUNT = 8
const START_HOUR = 10

let matchCounter = 0
function nextMatchNumber(): number {
  matchCounter += 1
  return matchCounter
}

function emptySlot(player: Player | null): MatchSlot {
  return { player, score: null, isForfeit: false }
}

function scheduleFor(matchNumber: number): string {
  const totalMinutes = START_HOUR * 60 + matchNumber * 25
  const h = Math.floor(totalMinutes / 60) % 24
  const m = totalMinutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function createMatch(opts: {
  bracket: BracketType
  round: number
  roundLabel: string
  boFormat: 7 | 9
  a: Player | null
  b: Player | null
  autoAdvance?: boolean
}): Match {
  const isBye = !!opts.autoAdvance && (opts.a === null || opts.b === null)
  const winner = isBye ? opts.a ?? opts.b : null
  const number = nextMatchNumber()
  return {
    id: createId('match'),
    number,
    bracket: opts.bracket,
    round: opts.round,
    roundLabel: opts.roundLabel,
    boFormat: opts.boFormat,
    table: isBye ? null : ((number - 1) % TABLE_COUNT) + 1,
    scheduledAt: isBye ? null : scheduleFor(number),
    slotA: emptySlot(opts.a),
    slotB: emptySlot(opts.b),
    winnerPlayerId: winner ? winner.id : null,
    status: winner ? 'finished' : 'pending',
    isBye,
    winnerRoute: null,
    loserRoute: null,
    eliminationRange: null,
  }
}

export function generateDoubleEliminationBracket(players: Player[]): BracketData {
  matchCounter = 0
  const n = players.length
  const slots = nextPowerOfTwo(n)
  const byeCount = slots - n
  const shuffled = shuffle(players)
  const byePlayers = shuffled.slice(0, byeCount)
  const rest = shuffled.slice(byeCount)

  const totalUpperRounds = Math.log2(slots)

  // ---- Upper bracket round 1 ----
  const wb0: Match[] = []
  const wb0Label = upperRoundLabel(slots / 2, 0)
  const wb0Bo = boFormatForUpperRound(0, totalUpperRounds)
  byePlayers.forEach((p) =>
    wb0.push(
      createMatch({ bracket: 'upper', round: 1, roundLabel: wb0Label, boFormat: wb0Bo, a: p, b: null, autoAdvance: true })
    )
  )
  for (let i = 0; i < rest.length; i += 2) {
    wb0.push(
      createMatch({ bracket: 'upper', round: 1, roundLabel: wb0Label, boFormat: wb0Bo, a: rest[i], b: rest[i + 1] ?? null })
    )
  }

  const upperRounds: Match[][] = [wb0]
  let count = wb0.length
  for (let r = 1; r < totalUpperRounds; r++) {
    count = count / 2
    const label = upperRoundLabel(count, r)
    const bo = boFormatForUpperRound(r, totalUpperRounds)
    upperRounds.push(
      Array.from({ length: count }, () =>
        createMatch({ bracket: 'upper', round: r + 1, roundLabel: label, boFormat: bo, a: null, b: null })
      )
    )
  }
  propagateByes(upperRounds)

  if (slots < 4) {
    return { upperRounds, lowerRounds: [], grandFinal: null, resetMatch: null, slots }
  }

  // ---- Lower bracket ----
  const stages = totalUpperRounds - 1
  const lowerRounds: Match[][] = []
  for (let s = 0; s < stages; s++) {
    const size = slots / Math.pow(2, s + 2)
    const minorLabel = lowerRoundLabel(2 * s, 2 * stages)
    const majorLabel = lowerRoundLabel(2 * s + 1, 2 * stages)
    const minorBo = boFormatForLowerRound(2 * s, 2 * stages)
    const majorBo = boFormatForLowerRound(2 * s + 1, 2 * stages)
    lowerRounds.push(
      Array.from({ length: size }, () =>
        createMatch({ bracket: 'lower', round: 2 * s + 1, roundLabel: minorLabel, boFormat: minorBo, a: null, b: null })
      )
    )
    lowerRounds.push(
      Array.from({ length: size }, () =>
        createMatch({ bracket: 'lower', round: 2 * s + 2, roundLabel: majorLabel, boFormat: majorBo, a: null, b: null })
      )
    )
  }

  // Mark structurally one-sided LB round-0 / major-0 matches (both/one
  // winner-bracket feeder was a bye).
  const lb0 = lowerRounds[0]
  const major0 = lowerRounds[1]
  for (let j = 0; j < lb0.length; j++) {
    const left = wb0[2 * j]
    const right = wb0[2 * j + 1]
    const leftBye = !!left?.isBye
    const rightBye = !!right?.isBye
    if (leftBye && rightBye) {
      major0[j].onlySide = 'B'
    } else if (leftBye && !rightBye) {
      lb0[j].onlySide = 'B'
    } else if (rightBye && !leftBye) {
      lb0[j].onlySide = 'A'
    }
  }

  const grandFinalBo: 7 | 9 = 9
  const grandFinal = createMatch({
    bracket: 'grand_final',
    round: 1,
    roundLabel: 'Гранд-финал',
    boFormat: grandFinalBo,
    a: null,
    b: null,
  })

  const bracket: BracketData = { upperRounds, lowerRounds, grandFinal, resetMatch: null, slots }
  wireRouting(bracket)
  wireEliminationRanges(bracket, n, wb0)
  return bracket
}

function propagateByes(rounds: Match[][]): void {
  for (let r = 0; r < rounds.length - 1; r++) {
    rounds[r].forEach((match, idx) => {
      if (match.winnerPlayerId) {
        const nextMatch = rounds[r + 1][Math.floor(idx / 2)]
        const winner = match.slotA.player?.id === match.winnerPlayerId ? match.slotA.player : match.slotB.player
        if (idx % 2 === 0) nextMatch.slotA.player = winner
        else nextMatch.slotB.player = winner
      }
    })
  }
}

/** Precompute winnerRoute / loserRoute for every match — pure structure, no results needed. */
function wireRouting(bracket: BracketData): void {
  const { upperRounds, lowerRounds, grandFinal } = bracket

  const target = (m: Match, slot: 'A' | 'B'): RoutingTarget => ({ matchId: m.id, matchNumber: m.number, slot })

  upperRounds.forEach((round, r) => {
    round.forEach((match, i) => {
      if (r + 1 < upperRounds.length) {
        const next = upperRounds[r + 1][Math.floor(i / 2)]
        match.winnerRoute = target(next, i % 2 === 0 ? 'A' : 'B')
      } else if (grandFinal) {
        match.winnerRoute = target(grandFinal, 'A')
      }

      if (match.isBye) {
        match.loserRoute = null // no loser produced
      } else if (lowerRounds.length) {
        if (r === 0) {
          const j = Math.floor(i / 2)
          const lb = lowerRounds[0][j]
          match.loserRoute = target(lb, i % 2 === 0 ? 'A' : 'B')
        } else {
          const majorRoundIdx = 2 * (r - 1) + 1
          const major = lowerRounds[majorRoundIdx][i]
          match.loserRoute = target(major, 'B')
        }
      }
    })
  })

  lowerRounds.forEach((round, r) => {
    round.forEach((match, i) => {
      const isMinor = r % 2 === 0
      if (isMinor) {
        const major = lowerRounds[r + 1][i]
        match.winnerRoute = target(major, 'A')
      } else if (r + 1 < lowerRounds.length) {
        const next = lowerRounds[r + 1][Math.floor(i / 2)]
        match.winnerRoute = target(next, i % 2 === 0 ? 'A' : 'B')
      } else if (grandFinal) {
        match.winnerRoute = target(grandFinal, 'B')
      }
      // Losing in the lower bracket is always a second loss -> eliminated.
      match.loserRoute = null
    })
  })
}

/**
 * Precompute the placement range a loser of each LOWER-bracket round
 * would receive. This only depends on bracket geometry (which winner-
 * bracket round-1 matches were byes), so it can be shown on a match card
 * before it's even played (e.g. "место 17-32").
 *
 * Every lower-bracket match eliminates exactly one player — EXCEPT
 * round 0 matches whose two winner-bracket feeders were BOTH byes
 * ("phantom", no real entrant ever reaches them) and the corresponding
 * round-1 ("major stage 0") match that only ever receives one real
 * entrant as a result. Everything from round 2 onward is always a real,
 * elimination-producing match.
 */
function wireEliminationRanges(bracket: BracketData, totalPlayers: number, wb0: Match[]): void {
  const { lowerRounds } = bracket
  if (!lowerRounds.length) return
  let remaining = totalPlayers

  const isPhantom: boolean[] = lowerRounds[0].map((_, j) => {
    const left = wb0[2 * j]
    const right = wb0[2 * j + 1]
    return !!left?.isBye && !!right?.isBye
  })

  lowerRounds.forEach((round, r) => {
    const skipIndex = (j: number) => r <= 1 && isPhantom[j]
    const groupSize = round.filter((_, j) => !skipIndex(j)).length
    if (groupSize > 0) {
      const hi = remaining
      const lo = remaining - groupSize + 1
      round.forEach((m, j) => {
        if (!skipIndex(j)) m.eliminationRange = [lo, hi]
      })
      remaining -= groupSize
    }
  })
}
