# Q-Orbit | Exploratory numerical updates

These results extend the existing theoretical V0.16-TA1 research record. They are simulations with assumed inputs, not measurements from an operational satellite or ground station. No device security or mission success probability is established.

## Collection window

The WS-01 study compared a fixed half-window of 102 seconds with one of 68 seconds on either side of peak elevation. Among 1,681 simulated conditions, 536 had a positive margin at 102 seconds and 567 at 68 seconds. The per-case optimized setting had 568. These are counts on a deterministic grid, not probabilities. At the reference case the candidate key length fell from 41,338 bits to 35,507 bits when using the shorter window. See [the case comparison](window-case-comparison.csv).

## Joint changes

At 102 seconds, 433 positive interior cases remained positive after each one-step change along either axis. Of these, 11 had at least one diagonal neighbor with a nonpositive margin. This finding is limited to the tested grid. See [the summary](joint-summary.csv).

## Numerical reproducibility

On the tested Mac, the unchanged executable passed 9 of 12 regression checks. A separate compatibility replay that emulated a different exponential calculation passed 12 of 12 with the original tolerances. Both yielded 41,338 whole candidate bits at the reference point. The historical machine's arithmetic path is unknown. See [the compatibility checks](compatibility-checks.csv).

## Prediction and referral

On 1,600 additional simulated input pairs at 68 seconds, the classifier made one error. A rule referring uncertain cases retained 1,547 predictions, all matching this sample's calculations, and referred 53 cases including that error. A simpler four-corner rule made the same decisions on these samples, so an advantage for AI is not established. See [the prediction records](predictor-evaluations.csv). Empty guarded values indicate referral.

The Q-Orbit display and personal coaching materials are maintained separately. These results do not claim independent field validation.
