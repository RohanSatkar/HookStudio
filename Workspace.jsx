import React, { useEffect, useState } from "react";
import {
  Cloud,
  BookOpen,
  Users,
  MessageSquare,
  Settings2,
  Check,
  Plus,
  ShieldCheck,
  BarChart3,
} from "lucide-react";
import { createClient } from "@supabase/supabase-js";
const cloud =
  SUPABASE_ENDPOINT && PUBLIC_KEY
    ? createClient(SUPABASE_ENDPOINT, PUBLIC_KEY)
    : null;
export async function api(path, body) {
  if (!cloud) {
    if (path === "session") return { signed: false, admin: false };
    if (path === "courses") return [];
    throw Error("Cloud accounts are not enabled.");
  }
  const { data, error } = await cloud.rpc("hookstudio_api", {
    op: path,
    payload: body ?? null,
  });
  if (error) throw Error(error.message);
  return data;
}
function Sign({ signed = false, register = false }) {
  const [show, open] = useState(false),
    [signup, create] = useState(false),
    [error, note] = useState(""),
    [busy, wait] = useState(false);
  const ref = React.useRef(null);
  useEffect(() => {
    if (show) ref.current?.showModal();
  }, [show]);
  if (!cloud)
    return <small>Guest mode · Cloud accounts are not enabled.</small>;
  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email")).trim(),
      password = String(data.get("password"));
    wait(true);
    note("");
    try {
      const result = signup
        ? await cloud.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: location.origin + "/" },
          })
        : await cloud.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      if (result.data.session) location.reload();
      else note("Check your email to confirm your account, then sign in.");
    } catch (err) {
      note(err.message);
    } finally {
      wait(false);
    }
  }
  if (signed)
    return (
      <>
        <button
          className="secondary"
          onClick={async () => {
            const { error } = await cloud.auth.signOut({ scope: "local" });
            if (error) note(error.message);
            else location.assign("/");
          }}
        >
          Sign out
        </button>
        <small role="status">{error}</small>
      </>
    );
  return (
    <>
      {register && (
        <button
          className="primary"
          onClick={() => {
            note("");
            create(true);
            open(true);
          }}
        >
          Sign up
        </button>
      )}
      <button
        className="secondary"
        onClick={() => {
          note("");
          create(false);
          open(true);
        }}
      >
        Sign in
      </button>
      {show && (
        <dialog
          ref={ref}
          onClose={() => open(false)}
          aria-label="Account access"
        >
          <form className="panel" onSubmit={submit}>
            <h2>{signup ? "Create account" : "Sign in"}</h2>
            <label>
              Email
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                minLength={signup ? 8 : 1}
                autoComplete={signup ? "new-password" : "current-password"}
                required
              />
            </label>
            <p role="status">{error}</p>
            <div className="row">
              <button disabled={busy} className="primary">
                {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
              </button>
              <button type="button" onClick={() => ref.current.close()}>
                Cancel
              </button>
            </div>
            <button
              type="button"
              className="textbtn"
              onClick={() => {
                create(!signup);
                note("");
              }}
            >
              {signup ? "Already registered? Sign in" : "Create an account"}
            </button>
          </form>
        </dialog>
      )}
    </>
  );
}
const stamp = (t) =>
  new Date(t).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
export function Account({ session, s, patch, go }) {
  const [b, set] = useState(null),
    [msg, say] = useState(""),
    [feedback, write] = useState(""),
    [busy, wait] = useState(false);
  async function act(fn) {
    wait(true);
    say("");
    try {
      await fn();
    } catch (e) {
      say(e.message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    if (session.signed) act(async () => set(await api("backup")));
  }, [session]);
  const passed = window.CURRICULUM.filter(
    (m, i) => s.answers[i] === m.quiz.correct,
  ).length;
  return (
    <section className="wrap section workspace">
      {session.offline && (
        <p role="alert">
          Account service unavailable. You can keep working locally.
        </p>
      )}
      <div className="eyeline">Your workspace</div>
      <div className="row">
        <h2>{s.name || "My account"}</h2>
        <div className="flex gap-3 flex-wrap">
          <Sign register signed={session.signed} />
        </div>
      </div>
      <div className="metrics">
        {[
          ["Lessons", s.done.length + "/12"],
          ["Quizzes passed", passed + "/6"],
          ["Shoot checks", s.shots.length + "/16"],
          ["Saved drafts", s.library.length],
        ].map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-5">
        <div className="panel">
          <Cloud />
          <h3>Project backup</h3>
          <p>
            Save a copy of this browser’s projects, profile, notes and progress
            to your account. Admins see your display name and progress totals in
            their dashboard. Use a personal device and leave out client secrets.
          </p>
          {session.signed ? (
            <>
              <p>
                {!b
                  ? "Checking storage…"
                  : b.paused
                    ? "Backup writes paused by admin."
                    : b.updated
                      ? "Last backup · " + stamp(b.updated)
                      : "No cloud backup yet."}
              </p>
              <div className="row">
                <button
                  className="primary"
                  disabled={!b || busy || !!b.paused}
                  onClick={() => {
                    if (
                      confirm(
                        "Replace your cloud copy with this browser’s work?",
                      )
                    )
                      act(async () => {
                        const r = await api("backup", {
                          state: s,
                          passed,
                          version: b.updated,
                        });
                        set({
                          updated: r.updated,
                          snapshot: JSON.stringify(s),
                        });
                        say("Backup saved.");
                      });
                  }}
                >
                  Save backup
                </button>
                {b?.snapshot && (
                  <button
                    className="secondary"
                    onClick={() => {
                      if (
                        confirm(
                          "Replace all local projects and progress with the cloud copy?",
                        )
                      ) {
                        patch(JSON.parse(b.snapshot));
                        say("Backup restored to this browser.");
                      }
                    }}
                  >
                    Restore
                  </button>
                )}
              </div>
              <button
                className="textbtn mt-6"
                onClick={() => {
                  if (
                    confirm(
                      "Delete the cloud backup and feedback? Local data will remain.",
                    )
                  )
                    act(async () => {
                      await api("erase", {});
                      set({});
                      say("Cloud data deleted.");
                    });
                }}
              >
                Delete my cloud data
              </button>
            </>
          ) : (
            <p>
              Sign in above to use cloud backup. Guest work stays in this
              browser.
            </p>
          )}
        </div>
        <div className="panel">
          <MessageSquare />
          <h3>Send feedback</h3>
          <p>
            Tell the course team what helped or where you got stuck. A new
            message replaces your previous one.
          </p>
          <textarea
            aria-label="Feedback"
            maxLength={800}
            disabled={!session.signed}
            placeholder={
              session.signed
                ? "What would you improve?"
                : "Sign in to send feedback"
            }
            value={feedback}
            onChange={(e) => write(e.target.value)}
          />
          <button
            disabled={busy || !feedback.trim()}
            className="secondary mt-3"
            onClick={() =>
              act(async () => {
                await api("feedback", { message: feedback });
                write("");
                say("Feedback sent.");
              })
            }
          >
            Send feedback
          </button>
        </div>
      </div>
      <p role="status">{msg}</p>
      <div className="row">
        <button className="textbtn" onClick={() => go("Admin")}>
          {session.admin ? "Open admin panel" : "Admin access"}
        </button>
        <button className="textbtn" onClick={() => go("Demo")}>
          Explore admin demo
        </button>
      </div>
      <p>
        Signing out leaves local drafts on this device. On shared devices, clear
        local work after backing up.
      </p>
      <button
        className="textbtn"
        onClick={() => {
          if (
            confirm(
              "Erase this browser’s HookStudio projects, profile and progress?",
            )
          ) {
            localStorage.removeItem("hookstudio-learning-2");
            location.reload();
          }
        }}
      >
        Clear local work
      </button>
    </section>
  );
}
const example = {
  id: "sample",
  title: "Make the first frame count",
  lesson:
    "Film the same pour twice. Start the first take on an empty counter. Start the second on a close-up of the first drop hitting the glass. Watch both with sound off. Which tells you sooner what the video is about?",
  exercise: "Film a three-second opening that makes sense without narration.",
  q: "What makes the second opening clearer?",
  options: [
    "A longer introduction",
    "The action is visible immediately",
    "A louder track",
  ],
  correct: 1,
  why: "Seeing the action gives the viewer context before the first word.",
};
const empty = {
  title: "",
  lesson: "",
  exercise: "",
  q: "",
  options: ["", "", ""],
  correct: 0,
  why: "",
};
function Workshop({ course: c }) {
  const [a, set] = useState(null);
  return (
    <article className="panel">
      <h3>{c.title}</h3>
      <p className="whitespace-pre-line">{c.lesson}</p>
      <h4>Try it</h4>
      <p>{c.exercise}</p>
      <h4>{c.q}</h4>
      <div className="row">
        {c.options.map((v, i) => (
          <button
            key={i}
            className={i === a ? "primary" : "secondary"}
            onClick={() => set(i)}
          >
            {v}
          </button>
        ))}
      </div>
      {a !== null && (
        <p role="status">
          {a === c.correct ? "Correct. " : "Try again. "}
          {c.why}
        </p>
      )}
    </article>
  );
}
export function Workshops({ courses }) {
  return courses.length ? (
    <section className="wrap section workspace">
      <div className="eyeline">Bonus practice</div>
      <h2>Studio workshops</h2>
      {courses.map((c) => (
        <Workshop key={c.id} course={c} />
      ))}
    </section>
  ) : null;
}
export function Admin({ session, demo, go, courses, reload }) {
  const [tab, T] = useState("Overview"),
    [edit, E] = useState(null),
    [note, N] = useState(""),
    [query, Q] = useState(""),
    [busy, B] = useState(false);
  const [data, D] = useState(
    demo
      ? {
          learners: ["Asha", "Kabir", "Mira"].map((alias, i) => ({
            uid: String(i),
            alias,
            done: [8, 12, 3][i],
            passed: [3, 6, 1][i],
            updated: Date.now(),
            paused: 0,
          })),
          feedback: [
            {
              uid: "1",
              message: "Can we add a window lighting exercise?",
              updated: Date.now(),
              resolved: 0,
            },
          ],
        }
      : { learners: [], feedback: [] },
  );
  const [sample, S] = useState([example]);
  const list = demo ? sample : courses;
  async function refresh() {
    D(await api("admin"));
    await reload();
  }
  useEffect(() => {
    if (!demo && session.admin) refresh().catch((e) => N(e.message));
  }, [session.admin]);
  if (!demo && !session.admin)
    return (
      <section className="wrap section workspace">
        <ShieldCheck />
        <h2>Admin access</h2>
        <p>
          {session.signed
            ? "This account does not have admin access."
            : "Sign in with the designated administrator account to manage the course."}
        </p>
        <div className="row">
          <Sign signed={session.signed} />
          <button className="primary" onClick={() => go("Demo")}>
            Explore admin demo
          </button>
        </div>
      </section>
    );
  const { learners, feedback } = data;
  async function action(op, x) {
    B(true);
    N("");
    try {
      if (demo) {
        if (op === "course")
          S([
            { ...x, id: x.id || crypto.randomUUID() },
            ...sample.filter((c) => c.id !== x.id),
          ]);
        if (op === "delete") S(sample.filter((c) => c.id !== x.id));
        if (op === "pause" || op === "resolve") {
          const k = op === "pause" ? "learners" : "feedback";
          D({
            ...data,
            [k]: data[k].map((r) =>
              r.uid === x.uid
                ? { ...r, [k === "learners" ? "paused" : "resolved"]: +x.value }
                : r,
            ),
          });
        }
      } else {
        await api("admin/" + op, x);
        await refresh();
      }
      E(null);
      N(demo ? "Demo updated in this view only." : "Changes saved.");
    } catch (e) {
      N(e.message);
    } finally {
      B(false);
    }
  }
  const tabs = ["Overview", "Workshops", "Learners", "Feedback"];
  const change = (k) => {
    T(k);
    E(null);
    N("");
    Q("");
  };
  function field(k, label, max, area = false) {
    const Tag = area ? "textarea" : "input";
    return (
      <label>
        {label}
        <Tag
          required
          maxLength={max}
          value={edit[k]}
          onChange={(e) => E({ ...edit, [k]: e.target.value })}
        />
      </label>
    );
  }
  return (
    <section className="wrap section workspace">
      <div className="eyeline">
        <ShieldCheck size={17} />
        {demo ? "Interactive demo · sample data" : "Administrator"}
      </div>
      <div className="row">
        <h2>Admin panel</h2>
        <button
          className="secondary"
          onClick={() => go(demo ? "Admin" : "Account")}
        >
          {demo ? "Admin sign-in" : "My account"}
        </button>
      </div>
      {demo && (
        <p>
          Try the controls here. Changes reset when you leave this page and
          never affect the live course.
        </p>
      )}
      <div className="rail">
        {tabs.map((t, i) => {
          let Icon = [BarChart3, BookOpen, Users, MessageSquare][i];
          return (
            <button key={t} aria-pressed={tab === t} onClick={() => change(t)}>
              <Icon size={17} />
              {t}
            </button>
          );
        })}
      </div>
      <div role="status" className="textbtn">
        {note}
      </div>
      {tab === "Overview" && (
        <>
          <div className="metrics">
            {[
              ["Learners with backups", learners.length],
              [
                "Course completed",
                learners.filter((l) => l.done === 12).length,
              ],
              ["Bonus workshops", list.length],
              ["Open feedback", feedback.filter((f) => !f.resolved).length],
            ].map(([k, v]) => (
              <div key={k}>
                <small>{k}</small>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="panel">
              <h3>Learning progress</h3>
              <p>Based on the latest manual backup from each learner.</p>
              {[
                "Getting started · 0–3",
                "Building skills · 4–8",
                "Finishing · 9–12",
              ].map((l, i) => {
                let n = learners.filter(
                  (u) => (u.done < 4 ? 0 : u.done < 9 ? 1 : 2) === i,
                ).length;
                return (
                  <div key={i}>
                    <div className="row">
                      <span>{l}</span>
                      <b>{n}</b>
                    </div>
                    <progress max={learners.length || 1} value={n} />
                  </div>
                );
              })}
            </div>
            <div className="panel feature">
              <BookOpen />
              <h3>Publish a workshop</h3>
              <p>
                Add a practical lesson, an assignment and a quiz below the six
                core modules. Core lessons stay fixed so saved progress remains
                valid.
              </p>
              <button className="primary" onClick={() => change("Workshops")}>
                Manage workshops
              </button>
            </div>
          </div>
        </>
      )}
      {tab === "Workshops" &&
        (!edit ? (
          <>
            <div className="row">
              <h3>Workshop library</h3>
              <button className="primary" onClick={() => E(empty)}>
                <Plus size={16} />
                New workshop
              </button>
            </div>
            {!list.length && (
              <p>
                No bonus workshops yet. Create the first one for your learners.
              </p>
            )}
            {list.map((c) => (
              <div key={c.id} className="panel row">
                <h3>{c.title}</h3>
                <div className="flex gap-4">
                  <button className="textbtn" onClick={() => E(c)}>
                    Edit
                  </button>
                  <button
                    disabled={busy}
                    onClick={() =>
                      confirm("Remove this workshop and quiz?") &&
                      action("delete", { id: c.id })
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </>
        ) : (
          <form
            className="panel"
            onSubmit={(e) => {
              e.preventDefault();
              if (
                new Set(edit.options.map((x) => x.trim().toLowerCase())).size <
                3
              )
                return N("Use three different options.");
              action("course", edit);
            }}
          >
            <h3>{edit.id ? "Edit workshop" : "New workshop"}</h3>
            {field("title", "Title", 90)}
            {field("lesson", "Lesson", 3000, true)}
            {field("exercise", "Practice assignment", 500)}
            {field("q", "Quiz question", 250)}
            {edit.options.map((o, i) => (
              <label key={i}>
                Option {i + 1}
                <input
                  required
                  maxLength={160}
                  value={o}
                  onChange={(e) =>
                    E({
                      ...edit,
                      options: edit.options.map((v, j) =>
                        i === j ? e.target.value : v,
                      ),
                    })
                  }
                />
              </label>
            ))}
            <label>
              Correct answer
              <select
                value={edit.correct}
                onChange={(e) => E({ ...edit, correct: +e.target.value })}
              >
                {[0, 1, 2].map((i) => (
                  <option key={i} value={i}>
                    Option {i + 1}
                  </option>
                ))}
              </select>
            </label>
            {field("why", "Explanation", 500)}
            <div className="row">
              <button disabled={busy} className="primary">
                {demo ? "Save demo workshop" : "Publish workshop"}
              </button>
              <button type="button" onClick={() => E(null)}>
                Cancel
              </button>
            </div>
          </form>
        ))}
      {tab === "Learners" && (
        <>
          <input
            aria-label="Search learners"
            value={query}
            placeholder="Search by display name"
            onChange={(e) => Q(e.target.value)}
          />
          {!learners.length && <p>No backups yet.</p>}
          {learners
            .filter((l) => l.alias.toLowerCase().includes(query.toLowerCase()))
            .map((l) => (
              <div className="panel row" key={l.uid}>
                <div>
                  <h3>{l.alias}</h3>
                  <small>{stamp(l.updated)}</small>
                </div>
                <span>
                  {l.done}/12 lessons · {l.passed}/6 quizzes
                </span>
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() =>
                    action("pause", { uid: l.uid, value: !l.paused })
                  }
                >
                  {l.paused ? "Resume backups" : "Pause backups"}
                </button>
              </div>
            ))}
        </>
      )}
      {tab === "Feedback" && (
        <>
          {!feedback.length && <p>No messages yet.</p>}
          {feedback.map((f) => (
            <div key={f.uid} className="panel row">
              <div>
                <small>
                  {stamp(f.updated)} · {f.resolved ? "Resolved" : "Open"}
                </small>
                <p>{f.message}</p>
              </div>
              <button
                className="secondary"
                disabled={busy}
                onClick={() =>
                  action("resolve", { uid: f.uid, value: !f.resolved })
                }
              >
                {f.resolved ? "Reopen" : "Resolve"}
              </button>
            </div>
          ))}
        </>
      )}
    </section>
  );
}
