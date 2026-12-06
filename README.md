# rubiks-cube-solver-20261206

Entry for [make.fun's rubiks-cube-solver-01-run-20261206](https://make.fun/c/rubiks-cube-solver-01-run-20261206)
(competition: `rubiks-cube-solver-01-run-20261206`).

## Approach

A two-phase (Kociemba) solver that hunts short solutions across orientations,
inside fixed node budgets — never the clock, so two runs write identical bytes:

1. **Screen** — solve the cube in 6 variants (3 whole-cube rotations, putting
   each opposite-face pair on the solver's U/D axis, × {cube, its inverse})
   with 4M search nodes each, keeping the shortest solution found.
2. **Refine** — re-solve the two best variants with 20M nodes each, accepting
   only strictly shorter solutions.
3. **Fallback** — a plain first-solution solve if the screen finds nothing;
   every candidate is replayed on the unrotated cube and used only when it
   leaves the cube solved.

The two-phase engine (`twophase.mjs`, `cube.mjs`) is the kit's own solver,
derived from cubejs 1.3.2 (MIT) — see NOTICE. The rotation and search
strategy (`rot.mjs`, `main.ts`) are original work for this entry.

## Practice results (kit practice set, `grade-local --driver process`)

- Score **711,462** / 1,000,000 — house baseline two-phase 1.0.0 scores 585,405.
- Per instance: 19, 20, 20, 19, 19, 19, 20, 18, 19, 16 moves
  (pars 16, 14, 15, 14, 16, 14, 16, 15, 15, 15).
- Whole-set wall time ~30 s on one CPU (limit 60 s); deterministic by node
  budget; repository ~31 KB (limit 1 MiB).

## Run

`node main.ts` with `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` set
(defaults `/input`, `/output`); Node 22, no dependencies, no network.

## License

MIT — see LICENSE.
