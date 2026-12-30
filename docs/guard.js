// Generated from guard.py. Load after the original grid.js and predict.js.
(function () {
  "use strict";
  const scores = {"midpoints": {"102": {"total": 1600, "correct": 1600, "fp": 0, "fn": 0, "answered": 1549, "referred": 51, "acceptedCorrect": 1549, "acceptedFp": 0, "acceptedFn": 0, "caught": 0, "referredPositive": 25, "referredNonpositive": 26, "coverage": 0.968125, "acceptedFpr": 0.0}, "68": {"total": 1600, "correct": 1597, "fp": 3, "fn": 0, "answered": 1547, "referred": 53, "acceptedCorrect": 1547, "acceptedFp": 0, "acceptedFn": 0, "caught": 3, "referredPositive": 24, "referredNonpositive": 29, "coverage": 0.966875, "acceptedFpr": 0.0}, "0": {"total": 1600, "correct": 1600, "fp": 0, "fn": 0, "answered": 1547, "referred": 53, "acceptedCorrect": 1547, "acceptedFp": 0, "acceptedFn": 0, "caught": 0, "referredPositive": 26, "referredNonpositive": 27, "coverage": 0.966875, "acceptedFpr": 0.0}}, "offset": {"102": {"total": 1600, "correct": 1600, "fp": 0, "fn": 0, "answered": 1549, "referred": 51, "acceptedCorrect": 1549, "acceptedFp": 0, "acceptedFn": 0, "caught": 0, "referredPositive": 29, "referredNonpositive": 22, "coverage": 0.968125, "acceptedFpr": 0.0}, "68": {"total": 1600, "correct": 1599, "fp": 1, "fn": 0, "answered": 1547, "referred": 53, "acceptedCorrect": 1547, "acceptedFp": 0, "acceptedFn": 0, "caught": 1, "referredPositive": 30, "referredNonpositive": 23, "coverage": 0.966875, "acceptedFpr": 0.0}, "0": {"total": 1600, "correct": 1598, "fp": 0, "fn": 2, "answered": 1547, "referred": 53, "acceptedCorrect": 1547, "acceptedFp": 0, "acceptedFn": 0, "caught": 2, "referredPositive": 32, "referredNonpositive": 21, "coverage": 0.966875, "acceptedFpr": 0.0}}};
  const examples = [{"id": "MID-0317", "policy": 68, "x": 4.6538461538461534e-07, "y": 0.013923076923076923, "margin": -155.71353504087517, "prediction": true, "guarded": null, "positiveCorners": 2}, {"id": "MID-0355", "policy": 68, "x": 4.948717948717948e-07, "y": 0.013307692307692309, "margin": -182.26733211433373, "prediction": true, "guarded": null, "positiveCorners": 2}, {"id": "MID-0467", "policy": 68, "x": 6.115384615384614e-07, "y": 0.010846153846153846, "margin": -103.6879902388863, "prediction": true, "guarded": null, "positiveCorners": 2}];
  function bounds(axis, value) {
    let a = 0;
    while (axis[a] < value) ++a;
    return [Math.max(0, a - 1), Math.min(axis.length - 1, a + (axis[a] === value ? 1 : 0))];
  }
  function predict(x, y, policy) {
    const raw = window.QPredict.predict(x, y, policy);
    if (raw === null) return null;
    const grid = window.grid;
    const column = policy === 102 ? 1 : policy === 68 ? 2 : 3;
    const [i0, i1] = bounds(grid.x, x), [j0, j1] = bounds(grid.y, y);
    for (let i = i0; i <= i1; ++i) {
      for (let j = j0; j <= j1; ++j) {
        const m = grid.values[i * grid.y.length + j][column];
        if (!Number.isFinite(m) || (m > 0) !== raw) return null;
      }
    }
    return raw;
  }
  for (const set of Object.values(scores)) {
    Object.values(set).forEach(Object.freeze);
    Object.freeze(set);
  }
  examples.forEach(Object.freeze);
  window.QGuard = Object.freeze({predict, scores: Object.freeze(scores), examples: Object.freeze(examples)});
})();
