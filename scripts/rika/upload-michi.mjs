// 理科「考え方の道すじ」を本番に入れる：画像を R2（shakai-private の rika/img/）、JSON を D1（private_files）へ。
// 先に node scripts/rika/build-michi.mjs で作っておく（npm run rika:upload は続けて行う）。
// 画像は名前が中身のハッシュなので、入れたことのあるものは入れ直さない（private/rika/michi/uploaded.json に覚える）。

import { execFile } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const BUCKET = "shakai-private";
const IMG = join(ROOT, "public", "api", "rika", "img");
const PRIVATE = join(ROOT, "private", "rika", "michi");
const DONE = join(PRIVATE, "uploaded.json");

const wrangler = (args) => run("npx", ["wrangler", ...args], { cwd: ROOT, shell: process.platform === "win32", maxBuffer: 1 << 24 });

const images = JSON.parse(readFileSync(join(PRIVATE, "images.json"), "utf8"));
const done = new Set(existsSync(DONE) ? JSON.parse(readFileSync(DONE, "utf8")) : []);
const todo = images.filter((n) => !done.has(n));
console.log(`画像：${images.length}枚のうち、まだ入れていない ${todo.length}枚を入れる`);

let i = 0;
let failed = 0;
async function worker() {
  while (i < todo.length) {
    const name = todo[i++];
    try {
      await wrangler(["r2", "object", "put", `${BUCKET}/rika/img/${name}`, "--file", join(IMG, name), "--content-type", "image/jpeg", "--remote"]);
      done.add(name);
      if (done.size % 50 === 0) {
        writeFileSync(DONE, JSON.stringify([...done]));
        console.log(`  ${done.size}枚`);
      }
    } catch (e) {
      failed++;
      console.error(`  失敗 ${name}: ${String(e.stderr ?? e).slice(0, 200)}`);
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
writeFileSync(DONE, JSON.stringify([...done]));
if (failed) {
  console.error(`画像 ${failed}枚が入らなかった。もう一度 npm run rika:upload を実行する`);
  process.exit(1);
}

await wrangler(["d1", "execute", "shakai", "--remote", "--file", join(PRIVATE, "upload.sql"), "--yes"]);
console.log("理科の道すじ（rika/michi.json）を D1 に入れた");
