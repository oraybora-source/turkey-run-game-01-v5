# Ember Escape — turkey-run-game-01 V5

A turkey escape game: **Saffron** the turkey runs 1,000 ft from the Barnyard to
the Pasture Gate, chased by **Farmer Crisp**, dodging carving knives, surviving
oven blasts, and hiding to break the chase — until ESCAPED or CAUGHT.

## How to play

- **SPACE** — Jump (clear the carving knife)
- **DOWN** — Hide (3 seconds to break the chase; needs a 30 ft gap)
- **SHIFT** — Dash (70 ft/s for 0.8 s, 4 s cooldown)
- Run is automatic. Lose all 3 feathers and you are Thanksgiving dinner.
- Beware the oven — it cannot be jumped. Each oven blast knocks you back 20 ft
  toward the farmer.

Score = distance + 25 per corn + 50 per successful hide (max 3) + 250 for escaping.
Maximum: 1,700.

## Run it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome. No network, no assets — all art
is drawn in code (Canvas 2D).

## Hand in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

## Files (one job per file)

`src/rules.js` (rules + score), `src/engine.js` (simulation, a port of
`sim/sim.py`), `src/turkey.js` (Saffron), `src/farmer.js` (Farmer Crisp),
`src/oven-blast.js` (the Oven Blast Rhythm hook), `src/obstacles.js` (knives,
corn, hide spots), `src/hiding.js` (hide), `src/difficulty.js` (Barnyard →
Kitchen), `src/score.js`, `src/controls.js`, `src/feedback.js`, `src/hud.js`,
`src/screens.js`, `src/render.js`, `src/palette.js`, `src/stages.js`,
`src/random.js`, `src/replay.js` (Sim1/Sim2 schedules + Monte Carlo policy),
`src/shots.js` (screenshot staging), `src/main.js` (loop + state machine).
