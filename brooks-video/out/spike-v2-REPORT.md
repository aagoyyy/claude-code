# Phase 0 refinement — prototype B vs ProVec (A)

Scope: head + torso only. Option B = 3D skeleton/geometry rendered as flat 2D vector. Legacy pipeline untouched.

## What changed in B
- Hair: replaced the smooth displaced cap with ~38 individual 3D hair locks (teardrop shells) rooted on the skull, depth-sorted, one flat colour + sparse highlight patches. Silhouette is now wavy like the reference and rotates continuously.
- Shoulders: rounded "cape" dome that flows from the collar into the sleeve (was angular); shadow band the arm casts on the torso flank (a 3D band that turns with the body).
- Collar: continuous neckband + two wings meeting in a V, soft shadow where they meet; V-neck skin width fixed in the sheet plane.
- Details: rolled cuffs with outlines, rounded buckle with inner bracket, chest pocket drawn in the sheet plane (no skew), thinner brows, nose/chin profile, thinner ear outline.
- Renderer: depth-banded painter order (fixes hidden geometry showing through), smooth per-vertex normals for cel shade edges, outline underlay only on rim cells.

## Rotation continuity (B final, uniform 0.5 deg/frame, 30 fps, 720 frames = one full turn)
| metric | B | A (Phase 0, unchanged) |
|---|---|---|
| frame-to-frame change, max / median | 1.82 | 1111 (static holds + crossfade bursts) |
| frames > 2x median | 0 | 305 of 719 are crossfade frames |
| silhouette-area step, max | 421 px | ~11,100 px |
| bbox width step, max | 3 px | n/a |
| bbox top step, max | 1 px | n/a |
| ghosting | none | 41% of the turn is a two-layer dissolve |

## Fidelity to ProVec (silhouette IoU, same scale/anchor, A vs B)
| view | head | torso | whole |
|---|---|---|---|
| front 0 | 0.867 | 0.933 | 0.901 |
| 3/4 front 45 | 0.875 | 0.935 | 0.899 |
| side 90 | 0.795 | 0.915 | 0.838 |
| 3/4 back 135 | 0.776 | 0.935 | 0.853 |
| back 180 | 0.814 | 0.933 | 0.879 |
| mean | 0.825 | 0.931 | 0.874 |
(was 0.833 whole / 0.763 head before this refinement; `spike-v2-silhouette-diff.png`: red = A only, cyan = B only)

## Performance (head + torso, 960x540)
SVG per frame 4.6 MB -> 1.7 MB; mesh build ~90 ms; render ~0.35 s/frame (720 frames ~ 4 min). Full body will cost more.

## Legacy regression
ProVecTurntable, ProWalkStrip, ProRunStrip, BrooksLaw25D, CharacterSheetPro, ProVecSheet: pixel-identical to the pre-spike commit (max diff 0). Only change to an existing file: Root.tsx, +7 lines of composition registration.

## Honest gaps (identity, not rotation)
- Hair is the right mass and a wavy silhouette, but not the same hair: ProVec's swept quiff / side-part flow and internal curls are only approximated (reads a bit rounder, more "bowl").
- Face: eyes lack the second glint, forehead reads taller, jaw has a slight kink in 3/4 view, ears are plain.
- Side view is the weakest (head IoU 0.80): chin/lip profile and chest depth are still a few units short of A.
