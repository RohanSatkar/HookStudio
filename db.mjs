import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import fs from "node:fs";
const db = new PGlite();
const owner = "aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa",
  student = "bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb";
await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key,email_confirmed_at timestamptz);
insert into auth.users values ('${owner}',now()),('${student}',now());
create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;`);
const sql = fs.readFileSync("supabase/setup.sql", "utf8");
await db.exec(sql);
await db.exec(sql);
await db.exec(
  fs
    .readFileSync("supabase/owner.sql", "utf8")
    .replace("YOUR-USER-UUID", owner),
);
async function role(uid = "") {
  await db.exec(
    `reset role;set "request.jwt.claim.sub"='${uid}';set role ${uid ? "authenticated" : "anon"};`,
  );
}
async function call(op, payload = null) {
  return (
    await db.query("select public.hookstudio_api($1,$2::jsonb) as result", [
      op,
      payload ? JSON.stringify(payload) : null,
    ])
  ).rows[0].result;
}
await role();
assert.deepEqual(await call("session"), { signed: false, admin: false });
await assert.rejects(call("admin"), /Sign in/);
await assert.rejects(call("feedback", { message: "test" }));
await role(student);
await assert.rejects(db.query("select * from hookstudio.learners"));
await assert.rejects(call("admin/course", {}), /Administrator/);
const b = {
  state: { name: "Test", script: ["a", "", "", ""], library: [], done: [1] },
  passed: 1,
};
const { updated } = await call("backup", b);
assert.equal(JSON.parse((await call("backup")).snapshot).name, "Test");
await assert.rejects(call("backup", b), /changed/);
await call("feedback", { message: "Good" });
await role(owner);
assert.equal((await call("session")).admin, true);
assert.deepEqual(await call("backup"), {});
assert.equal((await call("admin")).learners[0].snapshot, undefined);
await call("admin/pause", { uid: student, value: true });
await role(student);
await assert.rejects(call("backup", { ...b, version: updated }), /paused/);
await role(owner);
await call("admin/pause", { uid: student, value: false });
await call("admin/resolve", { uid: student, value: true });
assert.equal((await call("admin")).feedback[0].resolved, true);
const course = {
  title: "A",
  lesson: "B",
  exercise: "C",
  q: "D",
  options: ["a", "b", "c"],
  correct: 0,
  why: "e",
};
await assert.rejects(
  call("admin/course", { ...course, options: ["a", "A", "a"] }),
);
await call("admin/course", course);
await role();
const [{ id }] = await call("courses");
await role(owner);
await call("admin/course", { ...course, id, title: "Edited" });
assert.equal((await call("courses"))[0].title, "Edited");
await call("admin/delete", { id });
assert.equal((await call("courses")).length, 0);
await role(student);
await call("backup", { ...b, version: updated });
await call("erase", {});
await role(owner);
assert.deepEqual(await call("admin"), { learners: [], feedback: [] });
console.log(
  "PASS: PostgreSQL access controls, workshop CRUD, backups, isolation, feedback, deletion",
);
await db.close();
