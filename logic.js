(function (root) {
  "use strict";
  const weights = [0.1, 0.2, 0.53, 0.17];
  function allocate(seconds) {
    const n = Math.max(15, Math.min(60, Math.round(Number(seconds) || 30)));
    const ideal = weights.map((x) => x * n);
    const out = ideal.map(Math.floor);
    let left = n - out.reduce((a, b) => a + b, 0);
    const ranked = ideal
      .map((v, i) => ({ i, r: v - out[i] }))
      .sort((a, b) => b.r - a.r || a.i - b.i);
    for (let i = 0; i < left; i++) out[ranked[i].i]++;
    return out;
  }
  function words(text) {
    return String(text || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
  }
  function secondsFor(text) {
    return Math.round((words(text) / 2.5) * 10) / 10;
  }
  function hooks(topic, type) {
    topic = String(topic || "")
      .trim()
      .replace(/[.!?]+$/, "");
    if (!topic) return [];
    const f = {
      question: [
        `Struggling with ${topic}? Here's what to try first.`,
        `What actually matters when it comes to ${topic}?`,
        `Can one small change improve your approach to ${topic}?`,
      ],
      problem: [
        `If you're stuck on ${topic}, start with this.`,
        `Avoid this common mistake with ${topic}.`,
        `Before you try ${topic}, check this one thing.`,
      ],
      result: [
        `Here's a simple way to get started with ${topic}.`,
        `This is what a better approach to ${topic} can look like.`,
        `From confusing to clear: let's break down ${topic}.`,
      ],
      curiosity: [
        `Most beginners overlook this part of ${topic}.`,
        `There's a small detail about ${topic} worth knowing.`,
        `What I would check first when learning ${topic}.`,
      ],
      list: [
        `3 practical things to know about ${topic}.`,
        `Try these 2 steps before you attempt ${topic}.`,
        `A quick checklist for getting started with ${topic}.`,
      ],
    };
    return f[type] || f.question;
  }
  function evaluate(text, topic) {
    const t = String(text || "").trim(),
      n = words(t),
      key = String(topic || "")
        .toLowerCase()
        .split(/\s+/)
        .map((w) => w.replace(/[^\p{L}\p{N}]/gu, ""))
        .filter((w) => w.length >= 3);
    const lower = t.toLowerCase();
    let checks = [
      {
        name: "Concise opening",
        pass: n >= 4 && n <= 18,
        tip: "Aim for roughly 4–18 words; say it naturally.",
      },
      {
        name: "Topic is recognizable",
        pass: key.length > 0 && key.some((w) => lower.includes(w)),
        tip: "Name the subject or problem directly.",
      },
      {
        name: "Concrete invitation",
        pass:
          /\?|\b(how|why|try|learn|avoid|show|check|start|steps?|mistake|before|ways?|first|simple|look|here|break|improve|detail)\b/i.test(
            t,
          ) || /\d/.test(t),
        tip: "Offer a specific question, action, result or useful detail.",
      },
      {
        name: "Avoids hype phrases",
        pass:
          n > 0 &&
          !/go viral|guaranteed|100%|you won.t believe|watch till the end|changed my life/i.test(
            t,
          ),
        tip: "Remove exaggerated promises and generic engagement bait.",
      },
    ];
    return { count: n, score: checks.filter((c) => c.pass).length, checks };
  }
  function rubricScore(values) {
    return values.reduce(
      (s, v) => s + Math.max(0, Math.min(5, Math.round(Number(v) || 0))),
      0,
    );
  }
  const api = { allocate, words, secondsFor, hooks, evaluate, rubricScore };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.StudioLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
