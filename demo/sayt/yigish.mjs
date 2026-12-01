// Ochiq hostingga (Netlify, Vercel, GitHub Pages...) qo'yiladigan statik sayt:
//   node demo/sayt/yigish.mjs  ->  demo/sayt/dist + demo/sayt/logo-sayt.zip
import { execSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const ild = path.resolve(import.meta.dirname, "../..");
const bu = import.meta.dirname;
const chiq = path.join(bu, "dist");
const vaqt = path.join(bu, ".eksport");

execSync("node demo/build.mjs", { cwd: ild, stdio: "inherit" });
rmSync(vaqt, { recursive: true, force: true });
execSync(`npx tsx demo/eksport.ts ${vaqt} 30`, { cwd: ild, stdio: "inherit" });
const seed = {};
for (const kol of readdirSync(vaqt)) {
  seed[kol] = {};
  for (const f of readdirSync(path.join(vaqt, kol))) seed[kol][f.replace(/\.json$/, "")] = JSON.parse(readFileSync(path.join(vaqt, kol, f), "utf8"));
}
for (const k of ["joylar", "bronlar", "sharhlar", "tashriflar", "profillar"]) seed[k] ??= {};
const sana = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);

rmSync(chiq, { recursive: true, force: true });
mkdirSync(chiq, { recursive: true });
writeFileSync(path.join(chiq, "seed.js"), `window.__SEED_SANA=${JSON.stringify(sana)};window.__SEED=${JSON.stringify(seed)};`);
for (const f of ["index.html", "localdb.js"]) cpSync(path.join(bu, f), path.join(chiq, f));
for (const f of ["app.js", "app.css"]) cpSync(path.join(ild, "demo/dist", f), path.join(chiq, f));
rmSync(vaqt, { recursive: true, force: true });
rmSync(path.join(bu, "logo-sayt.zip"), { force: true });
execSync(`cd ${chiq} && zip -qr ../logo-sayt.zip .`);
console.log("tayyor: demo/sayt/dist va demo/sayt/logo-sayt.zip");
