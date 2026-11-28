/**
 * Flags Tailwind classes that have a canonical shorter form, e.g. `rounded-[24px]` → `rounded-3xl`,
 * `max-w-[480px]` → `max-w-120`. These are the "can be written as" hints Tailwind IntelliSense shows
 * in the editor; ESLint and Prettier don't catch them.
 *
 *   npm run lint:classes          # report, exit 1 if any
 *   npm run lint:classes -- --fix # rewrite them in place
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { __unstable__loadDesignSystem } from "@tailwindcss/node";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fix = process.argv.includes("--fix");

const cssPath = join(root, "src/app/globals.css");
const ds = await __unstable__loadDesignSystem(readFileSync(cssPath, "utf8"), { base: dirname(cssPath) });

/** The canonical form of a class, or null if it isn't a Tailwind class or is already canonical. */
function canonical(token) {
  try {
    if (!ds.candidatesToCss([token])[0]) return null;
    const result = ds.canonicalizeCandidates([token], { rem: 16 })[0];
    return result && result !== token ? result : null;
  } catch {
    return null;
  }
}

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(tsx?|jsx?)$/.test(name)) files.push(path);
  }
})(join(root, "src"));

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
let count = 0;

for (const file of files) {
  let text = readFileSync(file, "utf8");
  const tokens = new Set(text.match(/[^\s"'`{}]+/g) ?? []);
  let changed = false;

  for (const token of tokens) {
    if (!/[-:[]/.test(token)) continue;
    const better = canonical(token);
    if (!better) continue;
    count++;
    console.log(`${relative(root, file)}: ${token} → ${better}`);
    if (fix) {
      // Whole class only: bounded by whitespace, quotes, backticks or braces
      text = text.replace(new RegExp(`(?<=^|[\\s"'\`{])${escape(token)}(?=$|[\\s"'\`}])`, "g"), better);
      changed = true;
    }
  }
  if (changed) writeFileSync(file, text);
}

if (count === 0) console.log("Tailwind classes are canonical.");
else if (fix) console.log(`\nRewrote ${count} class(es). Run \`npm run format\` to re-sort them.`);
else {
  console.log(`\n${count} class(es) can be shortened. Run \`npm run lint:classes -- --fix\`.`);
  process.exit(1);
}
