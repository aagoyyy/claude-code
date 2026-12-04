# Phase 0 — refinement round 2: hair + face (B vs A)

Scope: only `src/character/spike/*` (+8 additive lines in `Root.tsx`). Legacy pipeline untouched
(`git diff 2782f1b` outside spike/out = 8 insertions, 0 deletions). Phase 1 NOT started.

## What changed in B
- **Face**: lower face is now rounder / broader (chin bulge `cos(mu)^0.72` below the equator), softer jaw taper
  and lateral jaw rise, slightly larger ears. Front view no longer reads as a V-shaped chin.
- **Hair**: ~45 3D clumps re-tuned — thinner crown/ring clumps (less "bowl", more swept wavy edge),
  temple/sideburn clumps narrower, new nape rows so the back of the head is covered down to the neck
  (previously showed bare skin at 135°/180°), flatter highlight bands.
- Rendering unchanged: flat fills, rim-only outlines, depth-banded painting (no ghosting).

## Numbers (green-bg silhouette IoU vs ProVec A, 5 views)
| view | head | whole |
|---|---|---|
| front 0° | 0.902 | 0.915 |
| 3/4 front 45° | 0.899 | 0.910 |
| side 90° | 0.824 | 0.856 |
| 3/4 back 135° | 0.800 | 0.865 |
| back 180° | 0.844 | 0.892 |
| **mean** | **0.854** (was 0.826) | **0.888** (was 0.874) |

## Continuity (720-frame uniform 360° sweep, 30 fps)
per-frame change max/median 1.72 (no frame > 2x median), silhouette bbox step max 3 px, area step max 398 px
(median 121) — no snapping/pops, no ghosting.

## Still different from A (honest list)
- Front hairline/quiff: A's swept strand over the right brow is only approximated.
- Cheek/jaw edge at front still has a thin dark sideburn strip from the nape clumps.
- Side-view nose/lip profile subtle; 3/4-back head IoU lowest (0.80).

## Files
`spike-v3-views-AvsB.png`, `spike-v3-heads-front-AvsB.png` (0/45/90), `spike-v3-heads-back-AvsB.png` (135/180/315),
`spike-v3-overlay.png`, `spike-v3-silhouette-diff.png`, `spike-v3-turntable-AvsB.mp4`, `spike-v3-B-360-contact.png`.
