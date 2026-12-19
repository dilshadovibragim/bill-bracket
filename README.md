# BILL4YOU — Double Elimination Bracket (Vue 3 + TypeScript + FSD)

Production-oriented Tournament Bracket Management app modeled after BILL4YOU,
built with **Vue 3 (Composition API + `<script setup>`)**, **TypeScript**,
**Pinia**, and **Tailwind CSS**, strictly organized with **Feature-Sliced
Design**.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-checks (vue-tsc) + production build
```

## Architecture (Feature-Sliced Design)

```
src/
  app/            — Vue app bootstrap, global styles, root component
  processes/      — cross-entity business processes
    bracket-progression/   → the double-elimination propagation engine:
                              validates a score, determines winner/loser,
                              routes both forward using each match's
                              precomputed winnerRoute / loserRoute
  pages/
    bracket-page/  — composes header + grid + drawer + placements
  widgets/
    tournament-header/      — controls (player count, regenerate), champion banner
    bracket-grid/           — UpperBracketGrid (pixel-tree + SVG connectors),
                              LowerBracketGrid (aligned columns), BracketGrid (combines + grand final)
    match-card/              — the core visual unit (BILL4YOU-style card)
    score-editor-drawer/     — drawer shell wrapping the edit-match-score feature
    placements-table/        — live "итоговые места" (final standings) table
  features/
    generate-bracket/        — pure bracket-construction algorithm (feature-triggered action)
    edit-match-score/        — score entry form + composable, calls the process layer
  entities/
    player/    — Player type, CountryFlag (SVG sticker, not emoji)
    match/     — Match/MatchSlot/BoFormat types, BO-format & round-label rules, BoBadge
    tournament/ — BracketData/TournamentState types, Pinia store, live placement calculator
  shared/
    ui/     — BaseButton, BaseDrawer
    lib/    — id generator, sample player data
```

Dependency direction is enforced top-down (`app → processes → pages → widgets →
features → entities → shared`) — nothing in `entities` imports from
`features`/`widgets`/`pages`, etc.

## Tournament logic

- **Upper bracket**: standard single-elimination shape. Players who lose
  drop into the lower bracket via a **precomputed routing reference**
  (`loserRoute`) attached to the match at generation time — no runtime
  lookup/guessing needed.
- **Lower bracket**: alternates "minor" rounds (lower-bracket survivors
  face each other) and "major" rounds (survivors face fresh upper-bracket
  losers). A second loss anywhere here eliminates the player and assigns
  a **placement range** (`место 33-48`, `место 9-16`, ...), computed live
  from the actual match results so it's only shown once truly confirmed.
- **Grand final**: upper-bracket champion (0 losses) vs. lower-bracket
  champion (1 loss). If the lower-bracket champion wins, a **reset match**
  is created automatically (bracket reset) since the upper-bracket
  champion now also has one loss.
- **BYE handling**: works for any player count, not just powers of two,
  including the tricky edge case where multiple BYEs collide in the same
  lower-bracket slot (validated by an automated 800-trial randomized
  simulation during development — 0 failures across 2–128 players).
- **BO7 / BO9**: BO7 (first to 4) for early rounds through 1/16; BO9
  (first to 5) from 1/8 through the Final — see
  `entities/match/model/matchRules.ts`.

## Interactive features

- Click the pencil icon on any playable match card to open the **score
  editor drawer**: set scores, mark a **ТП (technical forfeit)**, assign
  a table number and time.
- Results are **re-editable** at any time — resubmitting re-runs the
  propagation logic.
- Match cards show routing badges (`победитель на #88`, `проигравший на
  #79`) computed once at bracket generation — genuinely static, so they
  never lag behind the live bracket state.
- The bracket viewport scrolls both horizontally (rounds) and vertically
  (matches within a round) independently per section.

## Extending

- To add a new bracket format (e.g. Group Stage + Playoff), add a new
  generator module under `features/generate-bracket/model/` — the
  `BracketData` shape and the `processes/bracket-progression` engine
  don't need to change as long as the new format also produces
  `winnerRoute`/`loserRoute`-annotated matches.
- To swap the in-memory sample data for a real backend, replace
  `shared/lib/sampleData.ts` and the store's `regenerate` action with API
  calls — the entity/process layers are storage-agnostic.
