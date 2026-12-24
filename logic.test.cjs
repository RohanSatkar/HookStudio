const assert = require("node:assert/strict"),
  L = require("../web/logic.js");
for (let d = 15; d <= 60; d++) {
  const a = L.allocate(d);
  assert.equal(a.length, 4);
  assert.equal(
    a.reduce((s, x) => s + x, 0),
    d,
  );
  a.forEach((x) => assert.ok(Number.isInteger(x) && x >= 1));
}
assert.deepEqual(L.allocate(30), [3, 6, 16, 5]);
assert.equal(L.words("   "), 0);
assert.equal(L.words("This is a test"), 4);
assert.equal(L.secondsFor("One two three four five"), 2);
assert.deepEqual(L.hooks("", "question"), []);
for (const type of ["question", "problem", "result", "curiosity", "list"]) {
  assert.equal(L.hooks("phone photography", type).length, 3);
  L.hooks("phone photography", type).forEach((x) =>
    assert.ok(x.includes("phone photography")),
  );
}
assert.equal(L.evaluate("", "phone photography").score, 0);
assert.equal(
  L.evaluate("Try these 3 steps for phone photography.", "phone photography")
    .score,
  4,
);
assert.equal(
  L.evaluate(
    "Guaranteed to go viral with phone photography",
    "phone photography",
  ).checks[3].pass,
  false,
);
assert.equal(L.rubricScore([5, 5, 5, 5, 5]), 25);
assert.equal(L.rubricScore([0, 2, 4, 5, 3]), 14);
assert.equal(L.rubricScore([-1, 99, 0, 0, 0]), 5);
global.window = {};
require("../web/content.js");
assert.equal(window.CURRICULUM.length, 6);
assert.equal(
  window.CURRICULUM.reduce((n, m) => n + m.lessons.length, 0),
  12,
);
window.CURRICULUM.forEach((m) => {
  assert.ok(m.quiz.options[m.quiz.correct]);
  assert.ok(m.lessons.every((x) => x.points.length === 3 && x.exercise));
});
assert.equal(
  window.SHOOT_GROUPS.reduce((n, g) => n + g.items.length, 0),
  16,
);
console.log(
  "PASS: 46 duration cases; hook templates, scoring, speech estimates, rubric, curriculum, and checklist.",
);
