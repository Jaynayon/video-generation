# Running correction review

Angles are world thigh/shin angles from down, relative knee flexion and ankle dorsiflexion. Foot X is ankle relative to pelvis in H for the corrected pass. The old audit used the ball point, so its X column is not directly comparable.

## Executed poses

| φ | Before thigh / knee / shin / ankle | Before pitch / foot X / heel Y / IK | After thigh / knee / shin / ankle | After pitch / ankle X / heel Y / IK |
|---|---|---|---|---|
| 0 | 39.50 / 48.94 / -9.44 / 15.44 | 6.00 / 0.17 / -0.01 / 1.00 | 14.89 / 10.00 / 4.88 / 1.12 | 6.00 / 0.07 / 0.00 / 1.00 |
| 0.08 | 40.44 / 76.79 / -36.35 / 36.35 | 0.00 / 0.09 / 0.00 / 1.00 | 23.45 / 45.01 / -21.56 / 21.56 | 0.00 / 0.01 / 0.00 / 1.00 |
| 0.15 | 27.80 / 79.58 / -51.78 / 51.78 | 0.00 / 0.02 / 0.00 / 1.00 | 17.30 / 50.32 / -33.02 / 33.02 | 0.00 / -0.04 / 0.00 / 1.00 |
| 0.25 | -2.41 / 50.49 / -52.90 / 52.11 | -0.79 / -0.09 / 0.00 / 1.00 | -6.17 / 23.73 / -29.91 / 25.18 | -4.72 / -0.12 / 0.01 / 1.00 |
| 0.36 | -30.90 / 10.23 / -41.13 / 1.13 | -40.00 / -0.20 / 0.06 / 1.00 | -18.23 / 19.30 / -37.53 / -2.47 | -40.00 / -0.18 / 0.08 / 0.50 |
| 0.43 | -8.29 / 74.23 / -82.52 / 44.05 | -38.47 / -0.19 / 0.15 / 1.00 | -11.00 / 68.20 / -79.20 / -15.00 | -94.20 / -0.23 / 0.25 / 0.00 |
| 0.52 | -5.58 / 117.01 / -122.59 / 89.78 | -32.81 / -0.14 / 0.25 / 1.00 | 2.20 / 100.00 / -97.80 / -8.00 | -105.80 / -0.19 / 0.29 / 0.00 |
| 0.62 | -59.14 / 57.84 / -116.98 / 93.59 | -23.39 / -0.07 / 0.31 / 1.00 | 24.20 / 100.00 / -75.80 / -3.00 | -78.80 / -0.11 / 0.18 / 0.00 |
| 0.7 | -22.30 / 119.72 / -142.01 / 127.17 | -14.85 / 0.00 / 0.30 / 1.00 | 37.40 / 85.80 / -48.40 / -0.00 | -48.40 / -0.02 / 0.10 / 0.00 |
| 0.8 | 80.67 / 151.74 / -71.07 / 66.40 | -4.67 / 0.09 / 0.24 / 1.00 | 37.40 / 55.00 / -17.60 / 3.00 | -14.60 / 0.06 / 0.05 / 0.00 |
| 0.9 | 68.64 / 104.99 / -36.35 / 39.33 | 2.98 / 0.15 / 0.13 / 1.00 | 32.04 / 34.31 / -2.27 / 7.27 | 5.00 / 0.10 / 0.04 / 0.07 |

## Diagnosis

A was substantial. The old IK weight stayed at 1 throughout swing, and its speed was set from 0.52H. It overrode the intended swing and stance angles. The new speed is derived from the specified effective leg length and angles.

B contributed. The old execution reached 152° knee flexion and 81° thigh flexion. The new pass uses periodic monotone Hermite interpolation, one exaggeration application and a 100° knee cap.

C contributed to the lean mismatch. Pelvis/chest rotations alone do not enforce the ankle-to-neck line. That line still misses the requested 6–10° range.

D remains a concern. The approved mesh has not been reweighted. The review uses a hard rest-space material mask for panel edges. The close-up is provided for visual inspection; no claim of a clean deformation at every frame is made.

## 720-phase checks

- Cadence 172 spm, T = 0.698 s. Speed 2.43 units/s, step length 0.85 units (0.39H). The supplied formula yields less than the estimated 0.42–0.46H.
- PASS: maximum thigh 37.40°, maximum knee 100.00° (100° cap), trailing knee at .43 = 68.46°.
- PASS: sampled stance slip 0.01% of v, threshold 3%.
- FAIL: minimum knee 2.84° vs 3°, stance maximum 50.86° vs 45°.
- FAIL: minimum approximate sole height -0.00H vs -0.002H.
- FAIL: support-line lean range -4.82–21.13° vs 6–10°.
- Contact ankle 0.07H, toe-off ankle -0.18H. The latter is slightly beyond 0.18H.
- FAIL: several executed stance angles differ from the target by more than 5°. See run-corrected-tests.json for the phase table.
- Pending: exact sole mesh collision, flight separation, 24 fps pop test, and visual skin approval. The reported sample-to-sample angle change uses 720 samples, not video frames.

The contact sheet samples 17 frames at 24 fps for one 172-spm cycle, in side and three-quarter views. Gold is the ground guide and white is the right ankle plumb. No 6-second video was rendered.
