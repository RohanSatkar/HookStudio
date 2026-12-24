import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
const env = process.env;
const endpoint = env.SUPABASE_URL?.trim() || "",
  key = env.SUPABASE_PUBLISHABLE_KEY?.trim() || "";
if (
  (key || endpoint) &&
  (!key.startsWith("sb_publishable_") ||
    !/^https:\/\/[a-zA-Z0-9-]+\.supabase\.co\/?$/.test(endpoint))
)
  throw Error(
    "Set both SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY. Use the publishable key only.",
  );
let domain =
  env.SITE_URL ||
  env.VERCEL_PROJECT_PRODUCTION_URL ||
  env.VERCEL_URL ||
  "http://localhost:3000";
const origin = new URL(domain.includes("://") ? domain : "https://" + domain)
  .origin;
fs.rmSync("dist", { recursive: true, force: true });
fs.cpSync("web", "dist", { recursive: true });
for (const f of ["index.html", "robots.txt", "sitemap.xml"]) {
  const p = "dist/" + f;
  fs.writeFileSync(
    p,
    fs.readFileSync(p, "utf8").replaceAll("__SITE__", origin),
  );
}
await build({
  entryPoints: ["src/main.jsx"],
  bundle: true,
  minify: true,
  outfile: "dist/app.js",
  define: {
    SUPABASE_ENDPOINT: JSON.stringify(endpoint),
    PUBLIC_KEY: JSON.stringify(key),
  },
});
execFileSync(
  process.execPath,
  [
    "node_modules/tailwindcss/lib/cli.js",
    "-i",
    "src/style.css",
    "-o",
    "dist/style.css",
    "--minify",
  ],
  { stdio: "inherit" },
);
console.log(key ? "Cloud configuration included" : "Guest and demo build");
