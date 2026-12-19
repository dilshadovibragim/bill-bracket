import type { Match } from '@/entities/match/model/types'

export const CARD_W = 248
export const CARD_H = 116
export const BASE_V_GAP = 30
export const ROUND_GAP = 88

export interface TreeCell {
  match: Match
  y: number
  i: number
}

export interface TreeColumn {
  x: number
  matches: TreeCell[]
}

export interface Connector {
  key: string
  xStart: number
  xMid: number
  yTop: number
  yBottom: number
  yNext: number
}

export interface TreeLayout {
  columns: TreeColumn[]
  connectors: Connector[]
  totalWidth: number
  totalHeight: number
}

/** Only valid for a bracket whose round sizes exactly halve each round
 * (an upper/winner bracket). The lower bracket has irregular round sizes
 * and is rendered as simple columns instead — see LowerBracketGrid. */
export function computeTreeLayout(rounds: Match[][]): TreeLayout | null {
  if (!rounds.length) return null
  const n0 = rounds[0].length
  const totalHeight = n0 * CARD_H + (n0 - 1) * BASE_V_GAP

  const centers: number[][] = []
  centers[0] = rounds[0].map((_, i) => i * (CARD_H + BASE_V_GAP) + CARD_H / 2)
  for (let r = 1; r < rounds.length; r++) {
    centers[r] = rounds[r].map((_, i) => (centers[r - 1][2 * i] + centers[r - 1][2 * i + 1]) / 2)
  }

  const columns: TreeColumn[] = rounds.map((round, r) => ({
    x: r * (CARD_W + ROUND_GAP),
    matches: round.map((match, i) => ({ match, y: centers[r][i] - CARD_H / 2, i })),
  }))

  const connectors: Connector[] = []
  for (let r = 0; r < rounds.length - 1; r++) {
    for (let i = 0; i < rounds[r + 1].length; i++) {
      const yTop = centers[r][2 * i]
      const yBottom = centers[r][2 * i + 1]
      const yNext = centers[r + 1][i]
      const xStart = r * (CARD_W + ROUND_GAP) + CARD_W
      const xMid = xStart + ROUND_GAP / 2
      connectors.push({ key: `${r}-${i}`, xStart, xMid, yTop, yBottom, yNext })
    }
  }

  const totalWidth = rounds.length * CARD_W + (rounds.length - 1) * ROUND_GAP
  return { columns, connectors, totalWidth, totalHeight }
}
