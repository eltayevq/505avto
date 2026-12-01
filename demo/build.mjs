// Demo yig'ish: node demo/build.mjs  ->  demo/dist/{index.html, app.js, app.css}
import { build } from "esbuild";
import { execSync } from "node:child_process";
import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ild = path.resolve(import.meta.dirname, "..");
const d = (p) => path.join(ild, "demo", p);
const ALMASH = {
  "next/link": d("shim/link.tsx"),
  "next/navigation": d("shim/navigation.ts"),
  "@/actions/rol": d("amallar/rol.ts"),
  "@/actions/bron": d("amallar/bron.ts"),
  "@/actions/hamkor": d("amallar/hamkor.ts"),
  "@/actions/admin": d("amallar/admin.ts"),
  "@/actions/profil": d("amallar/profil.ts"),
  "@/lib/sorovlar/joylar": d("sorovlar.ts"),
};
const TAQIQ = ["@/lib/db", "@/lib/testRejim", "@prisma/client", "next/headers", "next/cache"];

// Demo sahifalarini asl sahifalardan yangilash
execSync(`python3 ${d("kochir.py")}`, { cwd: ild, stdio: "inherit" });
mkdirSync(d("dist"), { recursive: true });
// Stil: ilovaning globals.css i + demo manbalari
const globals = readFileSync(path.join(ild, "src/app/globals.css"), "utf8");
writeFileSync(d("stil.css"), globals.replace('@import "tailwindcss";', '@import "tailwindcss";\n@source "../src";\n@source "../demo";\n:root { --font-archivo: "Archivo"; }'));
await build({
  entryPoints: [d("main.tsx")],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  outfile: d("dist/app.js"),
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "warning",
  tsconfig: path.join(ild, "tsconfig.json"),
  plugins: [
    {
      name: "almashtirish",
      setup(b) {
        b.onResolve({ filter: /^(next\/|@\/|@prisma)/ }, (a) => {
          if (ALMASH[a.path]) return { path: ALMASH[a.path] };
          if (TAQIQ.includes(a.path)) return { errors: [{ text: `${a.path} demo'da ishlatilmaydi (${a.importer})` }] };
          return undefined;
        });
      },
    },
  ],
});
execSync(`npx @tailwindcss/cli -i ${d("stil.css")} -o ${d("dist/app.css")} --minify`, { cwd: ild, stdio: "inherit" });
copyFileSync(d("index.html"), d("dist/index.html"));
console.log("tayyor: demo/dist");
