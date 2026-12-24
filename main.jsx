import { Account, Admin, Workshops, api } from "./Workspace";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Play,
  Plus,
  Trash2,
  Timer,
  LayoutGrid,
  Clapperboard,
  BookOpen,
  Clock3,
  UserRound,
  X,
  Check,
  Menu,
  Film,
  Download,
  SlidersHorizontal,
  PenLine,
  Camera,
  NotebookPen,
  ClipboardCheck,
  Layers,
  Bookmark,
  Settings2,
} from "lucide-react";
const modules = window.CURRICULUM,
  L = window.StudioLogic;
const images = [1, 10, 9, 6, 12, 3],
  names = [
    "Short-form foundations",
    "Hook mastery",
    "Scripting & pacing",
    "Mobile cinematography",
    "Editing & accessibility",
    "Publishing & review",
  ];
const beats = ["Hook", "Setup", "Main value", "Payoff & close"];
const checks = window.SHOOT_GROUPS.flatMap((g) => g.items);
const ratings = [
  "Honest opening",
  "Pacing & payoff",
  "Picture & sound",
  "Readable captions",
  "Audience fit",
];
const blank = {
  board: ["", "", "", ""],
  library: [],
  faves: [],
  name: "",
  focus: "Creator",
  done: [],
  answers: {},
  notes: {},
  topic: "",
  format: "question",
  draft: "",
  title: "",
  duration: 30,
  script: ["", "", "", ""],
  shots: [],
  audience: "",
  goal: "",
  review: "",
  scores: [0, 0, 0, 0, 0],
  saved: [],
};
const key = "hookstudio-learning-2";
const read = () => {
  try {
    return { ...blank, ...JSON.parse(localStorage.getItem(key)) };
  } catch {
    return blank;
  }
};
const img = (i) => "media/" + images[i] + ".jpg";
const time = (i) => modules[i].lessons.reduce((s, l) => s + l.time, 0);
const links = [
  "Home",
  "Masterclass",
  "Templates",
  "Creator tools",
  "My projects",
];
const tools = [
  "Hook Lab",
  "Script Studio",
  "Shoot planner",
  "Rehearse",
  "Storyboard",
];
const toggle = (list, item) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
const replace = (list, i, v) => list.map((x, j) => (i === j ? v : x));
function Dialog({ close, children }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => e.target === ref.current && close()}
    >
      <section className="panel relative">
        <button aria-label="Close" className="close" onClick={close}>
          <X />
        </button>
        {children}
      </section>
    </dialog>
  );
}
function Demo({ i }) {
  return (
    <>
      <video
        key={i}
        controls
        playsInline
        autoPlay
        muted
        src={"media/demo" + i + ".mp4"}
      />
      <small>12-second visual example · On-screen captions · No audio</small>
    </>
  );
}
function App() {
  const [session, auth] = useState({}),
    [courses, setCourses] = useState([]);
  const reload = () => api("courses").then(setCourses);
  useEffect(() => {
    api("session")
      .then(auth)
      .catch(() => auth({ offline: true }));
    reload().catch(() => {});
  }, []);
  const [s, set] = useState(read),
    [modal, show] = useState(""),
    [page, pageSet] = useState(location.hash.slice(1) || "Home"),
    [menu, menuSet] = useState(false),
    [safe, storage] = useState(true);
  const patch = (p) => set((x) => ({ ...x, ...p }));
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(s));
      storage(true);
    } catch {
      storage(false);
    }
  }, [s]);
  useEffect(() => {
    const change = () => {
      try {
        const p = decodeURIComponent(location.hash.slice(1));
        pageSet(p === "My project" ? "My projects" : p || "Home");
      } catch {
        pageSet("Home");
      }
      window.scrollTo(0, 0);
      menuSet(false);
      show("");
    };
    window.addEventListener("hashchange", change);
    change();
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const go = (p) => {
    menuSet(false);
    show("");
    location.hash = encodeURIComponent(p);
    window.scrollTo(0, 0);
  };
  const next =
    Array.from({ length: 12 }, (_, n) => n).find((n) => !s.done.includes(n)) ??
    0;
  const open = (n) => go("lesson" + n);
  const active = page.startsWith("lesson")
    ? "Masterclass"
    : tools.includes(page)
      ? "Creator tools"
      : page;
  const [slide, slideSet] = useState(0);
  const start = () => (s.name ? open(next) : show("start"));
  const props = { s, patch, go, open, show };
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between">
          <button className="logo" onClick={() => go("Home")}>
            <i>
              <b />
              <b />
            </i>
            HookStudio
          </button>
          <nav className={menu ? "expanded" : ""}>
            {[...links, session.admin ? "Admin" : "Account"].map((p) => (
              <button
                key={p}
                aria-current={active === p ? "page" : undefined}
                onClick={() => go(p)}
              >
                {p}
              </button>
            ))}
          </nav>
          <div className="flex gap-3 items-center">
            <button
              aria-label="Open learner profile"
              className="avatar"
              onClick={() => show("profile")}
            >
              {s.name ? s.name[0].toUpperCase() : <UserRound size={20} />}
            </button>
            <button
              className="md:hidden"
              aria-label="Menu"
              aria-expanded={menu}
              onClick={() => menuSet(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {!safe && (
        <p role="alert">
          Storage unavailable. Export your work before leaving.
        </p>
      )}
      <main>
        {page === "Account" ? (
          <Account {...props} session={session} />
        ) : page === "Admin" || page === "Demo" ? (
          <Admin
            key={page}
            {...props}
            demo={page === "Demo"}
            session={session}
            courses={courses}
            reload={reload}
          />
        ) : page === "Home" ? (
          <>
            <div className={"hero scene" + slide}>
              <div className="picker" aria-label="Featured topics">
                {["Masterclass", "Templates", "Rehearsal"].map((t, i) => (
                  <button
                    key={i}
                    aria-label={"Feature " + t}
                    aria-pressed={slide === i}
                    onClick={() => slideSet(i)}
                  >
                    <i />
                  </button>
                ))}
              </div>
              <div className="wrap">
                <div className="eyeline">
                  <i />{" "}
                  {
                    [
                      "Creator masterclass",
                      "Template library",
                      "Rehearsal room",
                    ][slide]
                  }
                </div>
                <h1>
                  {
                    ["Short-form video", "Your next reel,", "Perfect your"][
                      slide
                    ]
                  }
                  <br />
                  <em>
                    {["masterclass", "scene by scene", "delivery"][slide]}
                  </em>
                </h1>
                <p>
                  {
                    [
                      "Write stronger hooks, find your rhythm and shoot better videos with the phone you already have.",
                      "Find a story for your next trip, tutorial or brand shoot. Customize a four-part script in minutes.",
                      "Read your script aloud with a timer that highlights each beat. Trim long lines before you start filming.",
                    ][slide]
                  }
                </p>
                {slide ? (
                  <div className="flex gap-3 mt-8 flex-wrap">
                    <button
                      className="primary"
                      onClick={() => go(slide === 1 ? "Templates" : "Rehearse")}
                    >
                      {slide === 1 ? "Browse templates" : "Open rehearsal"}
                    </button>
                    <button
                      className="secondary"
                      onClick={() => go("Script Studio")}
                    >
                      Write script
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="meta">
                      <span>
                        <Layers />6 modules
                      </span>
                      <span>
                        <BookOpen />
                        12 lessons
                      </span>
                      <span>
                        <Clock3 />
                        {modules.reduce((a, _, i) => a + time(i), 0)} min total
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button className="primary" onClick={start}>
                        <Play size={17} fill="currentColor" />
                        {s.done.length === 12
                          ? "Review course"
                          : s.done.length
                            ? "Continue learning"
                            : "Start learning"}
                      </button>
                      <button
                        className="secondary"
                        onClick={() => show("preview")}
                      >
                        <Film size={18} />
                        Watch preview
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
            {s.name && (
              <section className="wrap pt-8">
                <div className="panel">
                  <h3>Welcome back, {s.name}</h3>
                  <p>
                    {s.focus} · {s.done.length}/12 lessons ·{" "}
                    {
                      modules.filter((m, i) => s.answers[i] === m.quiz.correct)
                        .length
                    }
                    /6 checks passed · {s.shots.length}/16 shoot checks
                  </p>
                  <progress max="12" value={s.done.length} />
                  <button
                    className="textbtn"
                    onClick={() =>
                      go(
                        s.focus === "Brand editor"
                          ? "Script Studio"
                          : "My projects",
                      )
                    }
                  >
                    {s.focus === "Brand editor"
                      ? "Explore brand scripts"
                      : "Review your project"}
                  </button>
                </div>
              </section>
            )}
            <Studio {...props} home />
            <Catalog {...props} home />
            <Templates {...props} home />
          </>
        ) : page === "Templates" ? (
          <Templates {...props} />
        ) : page === "Masterclass" ? (
          <>
            <Catalog {...props} />
            <Workshops courses={courses} />
          </>
        ) : page.startsWith("lesson") ? (
          <Lesson
            {...props}
            n={Math.min(11, Math.max(0, parseInt(page.slice(6)) || 0))}
          />
        ) : page === "My projects" ? (
          <>
            <Projects {...props} />
            <Project {...props} />
          </>
        ) : (
          <Studio {...props} page={page} />
        )}
      </main>
      <footer className="wrap">
        <div className="row">
          <strong>HookStudio</strong>
          <button onClick={() => go("Account")}>Account &amp; backup</button>
          <button onClick={() => go("Admin")}>Admin panel</button>
          <button onClick={() => go("Demo")}>Admin demo</button>
        </div>
        Drafts save locally. Use Account for a manual cloud backup.
        <button className="textbtn block mt-3" onClick={() => show("help")}>
          Help &amp; privacy
        </button>
      </footer>
      {modal && (
        <Dialog close={() => show("")}>
          {modal === "help" ? (
            <>
              <h2>Using HookStudio</h2>
              <h4>Where do I start?</h4>
              <p>
                Start a lesson or choose a template. The script, shoot checklist
                and self-review belong to your active project.
              </p>
              <h4>Where are my drafts?</h4>
              <p>
                Open My projects to switch drafts. Use Export plan before
                clearing browser data. Downloads are readable text files.
              </p>
              <h4>Can other people see my work?</h4>
              <p>
                This public site saves your name, notes and projects in this
                browser by default. Account backups are optional. Anyone sharing
                this browser profile can see them. Avoid entering confidential
                client material. Clear this site’s browser storage to remove all
                local work.
              </p>
              <h4>How are hooks checked?</h4>
              <p>
                Templates and simple writing checks suggest revisions. Actual
                viewer retention requires analytics from published videos.
              </p>
            </>
          ) : modal === "preview" ? (
            <>
              <h2>Two ways to open a reel</h2>
              <Demo i={1} />
              <button className="primary mt-4" onClick={start}>
                Start learning
              </button>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                if (!f.get("name").trim()) return;
                patch({ name: f.get("name").trim(), focus: f.get("focus") });
                show("");
                if (modal === "start") open(next);
              }}
            >
              <h2>{s.name ? "Your profile" : "Set up your profile"}</h2>
              <p>Personalize your workspace on this browser.</p>
              <label>
                First name
                <input
                  name="name"
                  required
                  pattern=".*\S.*"
                  maxLength="30"
                  defaultValue={s.name}
                  placeholder="Your name"
                />
              </label>
              <label>
                Learning focus
                <select name="focus" defaultValue={s.focus}>
                  <option>Creator</option>
                  <option>Brand editor</option>
                </select>
              </label>
              <div className="flex flex-wrap gap-4 mt-5">
                <button className="primary">
                  {modal === "start" ? "Save and start" : "Save profile"}
                </button>
                {modal === "start" && (
                  <button type="button" onClick={() => open(next)}>
                    Skip for now
                  </button>
                )}
              </div>
            </form>
          )}
        </Dialog>
      )}
    </>
  );
}
function Catalog({ s, open, go, home, patch }) {
  const [filter, filterSet] = useState("All modules");
  return (
    <section className="wrap section">
      <div className="sectionhead">
        <h2>{home ? "Course modules" : "Masterclass"}</h2>
        {home ? (
          <button className="textbtn" onClick={() => go("Masterclass")}>
            View all modules
          </button>
        ) : (
          <select
            aria-label="Filter modules"
            value={filter}
            onChange={(e) => filterSet(e.target.value)}
          >
            {["All modules", "In progress", "Completed", "Saved"].map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        )}
      </div>
      <div className="cards">
        {modules.map((m, i) => {
          const count = [2 * i, 2 * i + 1].filter((n) =>
            s.done.includes(n),
          ).length;
          if (
            (home && i > 3) ||
            (filter === "In progress" && count !== 1) ||
            (filter === "Completed" && count !== 2) ||
            (filter === "Saved" && !s.saved.includes(i))
          )
            return null;
          return (
            <article key={i} className="relative">
              <button
                className="card"
                onClick={() =>
                  open(2 * i + (count === 1 && s.done.includes(i * 2) ? 1 : 0))
                }
              >
                <div className="photo">
                  <img src={img(i)} alt="" />
                  <span>
                    <Clock3 size={13} />
                    {time(i)} min
                  </span>
                </div>
                <small>
                  Module {String(i + 1).padStart(2, "0")} ·{" "}
                  {count ? count + "/2 complete" : "2 lessons"}
                </small>
                <h3>{names[i]}</h3>
              </button>
              <button
                className="save"
                aria-label={"Save " + names[i]}
                aria-pressed={s.saved.includes(i)}
                onClick={() => patch({ saved: toggle(s.saved, i) })}
              >
                <Bookmark
                  size={17}
                  fill={s.saved.includes(i) ? "currentColor" : "none"}
                />
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
function Lesson({ n, s, patch, go, open }) {
  const i = Math.floor(n / 2),
    m = modules[i],
    l = m.lessons[n % 2],
    q = m.quiz,
    a = s.answers[i];
  return (
    <section className="wrap section">
      <button className="textbtn mb-4" onClick={() => go("Masterclass")}>
        All modules
      </button>
      <div className="cols">
        <article key={n}>
          <div className="eyeline">
            {names[i]} · {l.time} min
          </div>
          <h2>{l.name}</h2>
          <p>{l.summary}</p>
          <Demo i={i} />
          {l.points.map(([h, p]) => (
            <div className="mt-6" key={h}>
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          ))}
          <div className="panel mt-6">
            <h3>Worked example</h3>
            <p>{l.example}</p>
            <label>
              {l.exercise}
              <textarea
                value={s.notes[n] || ""}
                onChange={(e) =>
                  patch({ notes: { ...s.notes, [n]: e.target.value } })
                }
                placeholder="Your assignment notes"
              />
            </label>
          </div>
          {n % 2 === 1 && (
            <div className="panel mt-5">
              <h3>{q.q}</h3>
              {q.options.map((o, k) => (
                <button
                  key={o}
                  className={"choice " + (a === k ? "selected" : "")}
                  onClick={() => patch({ answers: { ...s.answers, [i]: k } })}
                >
                  {o}
                </button>
              ))}
              {a !== undefined && (
                <p role="status">
                  {a === q.correct ? "Correct. " : "Try again. "}
                  {q.why}
                </p>
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-3 mt-5">
            <button
              className="primary"
              onClick={() => {
                if (!s.done.includes(n)) patch({ done: [...s.done, n] });
                n === 11 ? go("My projects") : open(n + 1);
              }}
            >
              {s.done.includes(n) ? "Continue" : "Complete & continue"}
            </button>
            <button
              className="secondary"
              onClick={() =>
                go(
                  [
                    "My projects",
                    "Hook Lab",
                    "Script Studio",
                    "Shoot planner",
                    "Shoot planner",
                    "My projects",
                  ][i],
                )
              }
            >
              Practice this skill
            </button>
          </div>
        </article>
        <aside className="panel">
          <h3>Lesson guide</h3>
          <progress max={12} value={s.done.length} />
          <small>{s.done.length} of 12 complete</small>
          {modules.map((m, k) => (
            <div key={k}>
              <h4>{names[k]}</h4>
              {m.lessons.map((l, j) => (
                <button
                  key={j}
                  className={"line " + (n === 2 * k + j ? "active" : "")}
                  onClick={() => open(2 * k + j)}
                >
                  {s.done.includes(2 * k + j) ? (
                    <Check size={16} />
                  ) : (
                    <Play size={13} />
                  )}
                  {l.name}
                </button>
              ))}
            </div>
          ))}
        </aside>
      </div>
    </section>
  );
}
const examples = [
  [
    "Creator tutorial",
    "Better coffee shots",
    "Phone photographers",
    "Teach two simple camera positions.",
    "Why does this latte look flat?",
    "Start with a clean lens and soft light near a window.",
    "For an iced drink, lower the camera until the layers fill the frame. For a foam design, hold the phone directly above the cup. Keep the edges of the table out of view.",
    "Compare the two shots and choose the one that shows the detail you love.",
  ],
  [
    "Product demo",
    "A new iced latte",
    "Local coffee lovers",
    "Show the layers and invite a tasting.",
    "What makes those layers?",
    "Here is how we build our new iced latte.",
    "Start with a clear glass full of ice. Pour in the milk. Now watch the espresso as it meets the ice. See the thin stripe of caramel between coffee and milk?",
    "Try it at our café this weekend.",
  ],
  [
    "Brand story",
    "Inside our bakery",
    "Neighbourhood customers",
    "Show the morning routine.",
    "What happens before we open?",
    "While the street is still quiet, the ovens warm up.",
    "We shape the dough by hand and score the tops. Listen for that first crackle as the loaves come out. We leave them to cool by the counter.",
    "Stop by for a slice when the doors open.",
  ],
];
function Studio(props) {
  const { go, page, home } = props;
  const sections = [HookLab, Script, Shoot, Rehearse, Storyboard],
    icons = [PenLine, Clapperboard, Camera, Timer, Film],
    idx = tools.indexOf(page),
    View = sections[idx];
  return (
    <section className="wrap section">
      <h2>Creator tools</h2>
      {idx < 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4 mt-5">
          {tools.map((t, i) => {
            const Icon = icons[i];
            return (
              <button
                className="panel toolcard text-left"
                key={t}
                onClick={() => go(t)}
              >
                <Icon />
                <h3 className="mt-4">{t}</h3>
                <p>
                  {
                    [
                      "Compare three opening lines for your topic.",
                      "Plan each beat or try a brand template.",
                      "Check framing, sound and captions.",
                      "Practice your script against the clock.",
                      "Plan camera angles and export subtitles.",
                    ][i]
                  }
                </p>
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <div className="flex gap-4 flex-wrap my-6">
            {tools.map((t) => (
              <button
                key={t}
                className={page === t ? "textbtn" : ""}
                onClick={() => go(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <View {...props} />
        </>
      )}
    </section>
  );
}
function HookLab({ s, patch, go }) {
  const [list, update] = useState([]),
    a = L.evaluate(s.draft, s.topic);
  return (
    <div className="grid md:grid-cols-2 gap-5">
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          update(L.hooks(s.topic, s.format));
        }}
      >
        <h3>Find your opening</h3>
        <label>
          Video topic
          <input
            required
            pattern=".*[a-zA-Z0-9\u0900-\u097F].*"
            title="Enter a topic with letters or numbers"
            maxLength={110}
            value={s.topic}
            placeholder="e.g. phone photography"
            onChange={(e) => {
              patch({ topic: e.target.value });
              update([]);
            }}
          />
        </label>
        <label>
          Style
          <select
            value={s.format}
            onChange={(e) => {
              patch({ format: e.target.value });
              update([]);
            }}
          >
            {["question", "result", "curiosity", "problem", "list"].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
        <button className="primary my-4">Generate hooks</button>
        <p>
          Template suggestions. Choose one and edit it to match what you can
          show.
        </p>
        {list.map((t) => (
          <button
            key={t}
            type="button"
            className="choice"
            onClick={() => patch({ draft: t })}
          >
            {t}
          </button>
        ))}
      </form>
      <div className="panel">
        <h3>Refine your opening</h3>
        <label>
          Hook draft
          <textarea
            value={s.draft}
            onChange={(e) => patch({ draft: e.target.value })}
          />
        </label>
        <p>
          {a.count} words · {a.score}/4 writing checks
        </p>
        {a.checks.map((c) => (
          <p key={c.name}>
            {c.pass ? "✓ " : "○ "}
            {c.name}
            {!c.pass && s.draft ? " — " + c.tip : ""}
          </p>
        ))}
        <button
          className="primary mt-4"
          disabled={!s.draft.trim()}
          onClick={() => {
            if (
              s.script[0] &&
              s.script[0] !== s.draft &&
              !confirm("Replace the first line of your current script?")
            )
              return;
            patch({ script: replace(s.script, 0, s.draft) });
            go(tools[1]);
          }}
        >
          Use in script
        </button>
      </div>
    </div>
  );
}
function Script({ s, patch, go }) {
  const times = L.allocate(s.duration);
  return (
    <div className="panel">
      <h3>Script Studio</h3>
      <p>Start with your own idea or load an editable example.</p>
      <div className="flex flex-wrap gap-2 mt-3">
        {examples.map(([t, title, audience, goal, ...script]) => (
          <button
            key={t}
            className="secondary"
            onClick={() => {
              if (
                [s.title, s.goal, s.audience, ...s.script].some(Boolean) &&
                !confirm(
                  "Open this example as a new project? Your current draft will be saved.",
                )
              )
                return;
              patch({
                ...snapshot(blank),
                library: shelve(s),
                title,
                audience,
                goal,
                script,
                duration: 30,
              });
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <label>
          Video title
          <input
            value={s.title}
            onChange={(e) => patch({ title: e.target.value })}
          />
        </label>
        <label>
          Target duration
          <select
            value={s.duration}
            onChange={(e) => patch({ duration: +e.target.value })}
          >
            {[15, 30, 45, 60].map((d) => (
              <option value={d} key={d}>
                {d} seconds
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex gap-1 mt-6">
        {times.map((t, i) => (
          <b
            key={i}
            className="text-center py-3 rounded-md text-black"
            style={{
              flex: t,
              background: ["#c2a7ff", "#f6b48f", "#97dfca", "#99bffc"][i],
            }}
          >
            {t}s
          </b>
        ))}
      </div>
      <p>
        Estimated speech time {L.secondsFor(s.script.join(" "))}s · Based on 150
        words per minute. Check with a timed read.
      </p>
      <div className="grid md:grid-cols-2 gap-4">
        {beats.map((t, i) => (
          <label key={t}>
            {t} · {times[i]}s
            <textarea
              value={s.script[i]}
              onChange={(e) =>
                patch({ script: replace(s.script, i, e.target.value) })
              }
            />
            <small>
              {L.secondsFor(s.script[i])}s spoken{" "}
              {L.secondsFor(s.script[i]) > times[i]
                ? " · Try trimming this line"
                : ""}
            </small>
          </label>
        ))}
      </div>
      <div className="flex gap-3 mt-5 flex-wrap">
        <button className="primary" onClick={() => go("Rehearse")}>
          Rehearse script
        </button>
        <button className="secondary" onClick={() => go("Storyboard")}>
          Storyboard
        </button>
        <button className="secondary" onClick={() => go(tools[2])}>
          Plan shoot
        </button>
        <button className="secondary" onClick={() => download(s)}>
          Export plan
        </button>
      </div>
    </div>
  );
}
function Shoot({ s, patch, go }) {
  return (
    <>
      <h3>{s.shots.length} of 16 production checks</h3>
      <progress max="16" value={s.shots.length} />
      <div className="grid md:grid-cols-2 gap-4 my-5">
        {window.SHOOT_GROUPS.map((g) => (
          <div key={g.name} className="panel">
            <h3>{g.name}</h3>
            {g.items.map((t) => (
              <label className="task" key={t}>
                <input
                  type="checkbox"
                  checked={s.shots.includes(t)}
                  onChange={() => patch({ shots: toggle(s.shots, t) })}
                />
                {t}
              </label>
            ))}
          </div>
        ))}
      </div>
      <button className="primary" onClick={() => go("My projects")}>
        Review project
      </button>
    </>
  );
}
function download(s) {
  const text = [
    s.title || "Untitled short",
    s.name,
    s.audience,
    s.goal,
    "",
    "SCRIPT · " + s.duration + " seconds",
    ...beats.map(
      (b, i) => b + " (" + L.allocate(s.duration)[i] + "s) — " + s.script[i],
    ),
    "",
    "STORYBOARD",
    ...beats.map((b, i) => b + " — " + (s.board?.[i] || "")),
    "",
    "PRODUCTION",
    ...checks.map((t) => (s.shots.includes(t) ? "[x] " : "[ ] ") + t),
    "",
    "ASSIGNMENTS",
    ...Object.entries(s.notes).map(
      ([k, v]) => modules[Math.floor(k / 2)].lessons[k % 2].name + " — " + v,
    ),
    "",
    "SELF-REVIEW " + L.rubricScore(s.scores) + "/25",
    ...ratings.map((r, i) => r + " " + s.scores[i] + "/5"),
    s.review,
  ].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  a.download = "HookStudio-plan.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function Project({ s, patch, go }) {
  return (
    <section className="wrap section">
      <div className="sectionhead">
        <h2>Active project</h2>
        <button className="primary" onClick={() => download(s)}>
          <Download size={17} />
          Export plan
        </button>
      </div>
      <p>
        Make a 15–60 second vertical video using your phone and preferred
        editor. Review the finished cut here.
      </p>
      <div className="grid md:grid-cols-2 gap-5 mt-5">
        <div className="panel">
          <h3>Project brief</h3>
          {["title", "audience", "goal"].map((k, i) => (
            <label key={k}>
              {
                [
                  "Video title",
                  "Target audience",
                  "What should the viewer learn or do?",
                ][i]
              }
              <input
                value={s[k]}
                onChange={(e) => patch({ [k]: e.target.value })}
              />
            </label>
          ))}
          <h4>Script · {s.duration} seconds</h4>
          {beats.map((b, i) => (
            <p key={b}>
              <strong>{b}</strong> · {s.script[i] || "Unwritten"}
            </p>
          ))}
          <button className="textbtn mt-4" onClick={() => go(tools[1])}>
            Edit script
          </button>
          <br />
          <button className="textbtn mt-3" onClick={() => go(tools[2])}>
            Shoot checklist · {s.shots.length}/16
          </button>
        </div>
        <div className="panel">
          <h3>Self-review · {L.rubricScore(s.scores)}/25</h3>
          <p>Score each area from 0 to 5. These are your own ratings.</p>
          {ratings.map((r, i) => (
            <label key={r}>
              {r} · {s.scores[i]}/5
              <input
                type="range"
                min={0}
                max={5}
                value={s.scores[i]}
                onChange={(e) =>
                  patch({ scores: replace(s.scores, i, +e.target.value) })
                }
              />
            </label>
          ))}
          <label>
            What would you change in the next version?
            <textarea
              value={s.review}
              onChange={(e) => patch({ review: e.target.value })}
            />
          </label>
        </div>
      </div>
    </section>
  );
}

const collection = [
  [
    "Travel",
    4,
    30,
    "The summit reveal",
    "Weekend hikers",
    "Build to a wide landscape reveal.",
    "What’s beyond this ridge?",
    "Start on the boots, not the view.",
    "Follow the footsteps for two cuts. Let the wind take over the soundtrack. As the trail flattens out, slowly lift the lens above the rocks.",
    "Hold the horizon for three seconds. Where would you hike next?",
  ],
  [
    "Food",
    16,
    15,
    "Layers of an iced latte",
    "Coffee fans",
    "Highlight a signature drink.",
    "Watch the espresso settle.",
    "Ice first, then cold milk.",
    "Pour slowly over the ice. See that caramel line forming in the middle?",
    "Stir for a softer finish.",
  ],
  [
    "Education",
    9,
    30,
    "A cleaner jump cut",
    "New editors",
    "Teach a cut on movement.",
    "Spot the hidden cut.",
    "I filmed these moments an hour apart.",
    "In the first clip my hand reaches for the lens. In the second, it moves away. Trim both clips where the screen goes dark and join them there.",
    "Play it again. This time watch my sleeve.",
  ],
  [
    "Brand",
    6,
    30,
    "Behind the studio doors",
    "Potential clients",
    "Show how a team prepares a shoot.",
    "The shoot starts before anyone arrives.",
    "Here’s what happens before we press record.",
    "We block the daylight, test the key light and mark each position on the floor. A short audio test catches the hum from the room next door.",
    "Now the artist can step in and start creating.",
  ],
  [
    "Travel",
    3,
    15,
    "City after dark",
    "City explorers",
    "Build a night montage.",
    "Same street. Different city.",
    "Stay until the lights come on.",
    "Cut from a single headlight to the whole avenue, then let the traffic hum.",
    "Listen to that change.",
  ],
  [
    "Education",
    12,
    15,
    "A sharper opening",
    "Student creators",
    "Rewrite a vague introduction.",
    "Cut the greeting.",
    "Start with one problem.",
    "Replace “welcome to my channel” with “why do my clips look shaky?”",
    "Then show the fix.",
  ],
  [
    "Brand",
    18,
    15,
    "Meet the regulars",
    "Local café visitors",
    "Tell a customer story with permission.",
    "Three cups, every Friday.",
    "It started with two friends.",
    "Then a neighbour joined. Now we always set aside the window table.",
    "Who would you bring?",
  ],
  [
    "Food",
    17,
    30,
    "One table, three angles",
    "Home baristas",
    "Show different camera angles.",
    "One table, three shots.",
    "This window is the only light I need.",
    "Start wide so we see the whole table. Move to eye level to catch the steam against the dark wall. Finally, shoot from above to show the pattern.",
    "Which angle tells your story best?",
  ],
  [
    "Education",
    1,
    30,
    "First take checklist",
    "Mobile filmmakers",
    "Prevent avoidable reshoots.",
    "Before you hit record, pause.",
    "I lost an entire take to background noise.",
    "Clean the lens, check the edges of your frame, then record one sentence. Listen back with headphones and check that the voice is clear.",
    "Ten seconds of testing can save another take.",
  ],
];
const fields = [
  "board",
  "title",
  "duration",
  "script",
  "shots",
  "audience",
  "goal",
  "review",
  "scores",
  "topic",
  "format",
  "draft",
];
const snapshot = (s) =>
  Object.fromEntries(fields.map((k) => [k, s[k] ?? blank[k]]));
function shelve(s) {
  const used = fields.some(
    (k) => JSON.stringify(s[k]) !== JSON.stringify(blank[k]),
  );
  return used ? [snapshot(s), ...s.library] : s.library;
}
function Templates({ s, patch, go, home }) {
  const [q, query] = useState(""),
    [cat, filter] = useState("All"),
    [item, view] = useState(null);
  const list = home
    ? collection.slice(0, 3)
    : collection.filter(
        (t) =>
          (cat === "All" ||
            cat === t[0] ||
            (cat === "Saved" && s.faves.includes(t[3]))) &&
          t.join(" ").toLowerCase().includes(q.trim().toLowerCase()),
      );
  function useTemplate() {
    const [category, picture, duration, title, audience, goal, ...script] =
      item;
    patch({
      ...snapshot(blank),
      duration,
      title,
      audience,
      goal,
      script,
      library: shelve(s),
    });
    go("Script Studio");
  }
  return (
    <section className="section wrap">
      <div className="sectionhead">
        <h2>{home ? "Featured templates" : "Script templates"}</h2>
        {home ? (
          <button className="textbtn" onClick={() => go("Templates")}>
            Browse all templates
          </button>
        ) : (
          <input
            type="search"
            aria-label="Search templates"
            className="searchbox"
            placeholder="Search by topic or goal"
            value={q}
            onChange={(e) => query(e.target.value)}
          />
        )}
      </div>
      {!home && (
        <div className="flex flex-wrap gap-2 mb-6">
          {["All", "Travel", "Food", "Education", "Brand", "Saved"].map((c) => (
            <button
              key={c}
              className="chip"
              aria-pressed={cat === c}
              onClick={() => filter(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      <div className="grid md:grid-cols-3 gap-5">
        {list.map((t) => (
          <article className="relative" key={t[3]}>
            <button className="template" onClick={() => view(t)}>
              <img src={"media/" + t[1] + ".jpg"} alt="" />
              <div>
                <small>
                  {t[0]} · {t[2]} seconds
                </small>
                <h3>{t[3]}</h3>
              </div>
            </button>
            <button
              className="save"
              aria-pressed={s.faves.includes(t[3])}
              aria-label={"Bookmark " + t[3]}
              onClick={() => patch({ faves: toggle(s.faves, t[3]) })}
            >
              <Bookmark
                size={17}
                fill={s.faves.includes(t[3]) ? "currentColor" : "none"}
              />
            </button>
          </article>
        ))}
      </div>
      {!list.length && (
        <p>
          {cat === "Saved"
            ? "Bookmark templates to keep them here."
            : "No matching templates. Try another topic."}
        </p>
      )}
      {item && (
        <Dialog close={() => view(null)}>
          <h2>{item[3]}</h2>
          <p>
            {item[2]} seconds · {item[5]}
          </p>
          {beats.map((b, i) => (
            <div key={b}>
              <h4>{b}</h4>
              <p>{item[6 + i]}</p>
            </div>
          ))}
          <button className="primary mt-6" onClick={useTemplate}>
            Start a new project
          </button>
          <p>Previous drafts stay in My projects.</p>
        </Dialog>
      )}
    </section>
  );
}
function Projects({ s, patch, go }) {
  const [expanded, setExpanded] = useState(true);
  return (
    <section className="wrap pt-8">
      <div className="sectionhead">
        <h2>My projects</h2>
        <div className="flex flex-wrap gap-2">
          <button className="secondary" onClick={() => go("Templates")}>
            Browse templates
          </button>
          <button
            className="primary"
            onClick={() => {
              patch({ ...snapshot(blank), library: shelve(s) });
              go("Script Studio");
            }}
          >
            <Plus size={16} />
            New script
          </button>
        </div>
      </div>
      <p>
        One active project at a time. Your scripts and notes stay in this
        browser until you choose to back up your work in Account.
      </p>
      {!!s.library.length && (
        <>
          <button
            className="textbtn my-3"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Hide" : "Show"} saved drafts ({s.library.length})
          </button>
          {expanded &&
            s.library.map((d, i) => (
              <div key={i} className="draftrow">
                <button
                  className="text-left flex-1"
                  onClick={() =>
                    patch({
                      ...d,
                      library: shelve({
                        ...s,
                        library: s.library.filter((_, j) => i !== j),
                      }),
                    })
                  }
                >
                  {d.title || d.script[0] || d.topic || "Untitled project"} ·{" "}
                  {d.duration}s<small className="block">Open draft</small>
                </button>
                <button
                  aria-label={"Delete draft " + (i + 1)}
                  onClick={() => {
                    if (confirm("Delete this saved draft from this browser?"))
                      patch({ library: s.library.filter((_, j) => i !== j) });
                  }}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
        </>
      )}
    </section>
  );
}
function Rehearse({ s, go }) {
  const [running, run] = useState(false),
    [elapsed, tick] = useState(0),
    [size, resize] = useState(28);
  const times = L.allocate(s.duration),
    words = L.words(s.script.join(" "));
  useEffect(() => {
    if (!running) return;
    const start = performance.now() - elapsed * 1000;
    const timer = setInterval(
      () => tick(Math.floor((performance.now() - start) / 1000)),
      150,
    );
    return () => clearInterval(timer);
  }, [running]);
  const idx = times.findIndex(
    (_, i) => elapsed < times.slice(0, i + 1).reduce((a, b) => a + b, 0),
  );
  return (
    <div className="panel">
      <h3>Rehearsal timer</h3>
      <p>Read your script aloud. The highlight follows your planned pacing.</p>
      <div className="flex flex-wrap items-center gap-3 my-5">
        <strong className="text-3xl tabular-nums" role="timer">
          {elapsed}s / {s.duration}s
        </strong>
        <button
          className="primary"
          disabled={!words}
          onClick={() => run(!running)}
        >
          {running ? "Pause" : elapsed ? "Resume" : "Start timer"}
        </button>
        <button
          className="secondary"
          onClick={() => {
            run(false);
            tick(0);
          }}
        >
          Reset
        </button>
        <button className="chip" onClick={() => resize(size === 28 ? 36 : 28)}>
          {size === 28 ? "Larger text" : "Smaller text"}
        </button>
      </div>
      {words === 0 ? (
        <p>Write your script first or load a template to begin.</p>
      ) : (
        <>
          <progress value={Math.min(elapsed, s.duration)} max={s.duration} />
          {idx < 0 && (
            <p role="status">
              Target reached. {elapsed - s.duration} seconds over the planned
              time.
            </p>
          )}
          {beats.map((b, i) => (
            <div key={b} className={"readrow " + (idx === i ? "now" : "")}>
              <small>
                {b} · {times[i]}s
              </small>
              <p style={{ fontSize: size }}>{s.script[i] || "Visual pause"}</p>
            </div>
          ))}
        </>
      )}
      <button className="textbtn mt-4" onClick={() => go("Script Studio")}>
        Edit script
      </button>
    </div>
  );
}

function Storyboard({ s, patch, go }) {
  const t = L.allocate(s.duration),
    board = s.board || blank.board;
  let time = 0;
  const scenes = t.map((sec, i) => {
    const start = time;
    time += sec;
    return { start, end: time, text: s.script[i].trim() };
  });
  function captions() {
    const stamp = (n) =>
      new Date(Math.round(n * 1000))
        .toISOString()
        .slice(11, 23)
        .replace(".", ",");
    const cues = [];
    for (const { start, end, text } of scenes) {
      if (!text) continue;
      const words = text.split(/\s+/),
        n = Math.ceil(words.length / 7);
      for (let k = 0; k < n; k++) {
        const at = (i) => stamp(start + ((end - start) * i) / n);
        cues.push(
          [
            cues.length + 1,
            at(k) + " --> " + at(k + 1),
            words
              .slice(
                Math.round((k * words.length) / n),
                Math.round(((k + 1) * words.length) / n),
              )
              .join(" "),
          ].join("\n"),
        );
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([cues.join("\n\n") + "\n"], { type: "text/plain" }),
    );
    a.download = "HookStudio.srt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  return (
    <div className="workspace">
      <div className="row">
        <h3>
          {s.title || "Untitled short"} · {s.duration}s
        </h3>
        <button className="textbtn" onClick={() => go("Script Studio")}>
          Edit script
        </button>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {scenes.map(({ start, end, text }, i) => (
          <article className="panel" key={i}>
            <div className="eyeline">
              {start}–{end} sec · {beats[i]}
            </div>
            <p>{text || "Add your line in Script Studio."}</p>
            <label>
              Camera direction
              <textarea
                value={board[i]}
                placeholder={
                  [
                    "Open on a close-up of the result",
                    "Cut to a wide view for context",
                    "Show the action over the shoulder",
                    "Match the opening angle for comparison",
                  ][i]
                }
                onChange={(e) =>
                  patch({ board: replace(board, i, e.target.value) })
                }
              />
            </label>
          </article>
        ))}
      </div>
      <p>
        Subtitle timings follow your script budget. Check them against your
        recording before posting.
      </p>
      <div className="row">
        <button className="primary" onClick={() => download(s)}>
          Export plan
        </button>
        <button
          disabled={!scenes.some((x) => x.text)}
          className="secondary"
          onClick={captions}
        >
          Download subtitles (.srt)
        </button>
      </div>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
