// GET /api/kokugo-michi/michi.json … 国語「考え方の道すじ」のデータ（D1 の private_files 表。path = kokugo-michi/michi.json~00, ~01 …）
// GET /api/kokugo-michi/img/<hash>.jpg … 過去問のページの画像（R2 の PRIVATE の kokugo-michi/img/<hash>.jpg）
// どちらも git に入れないので静的ファイルにはしない。ログインしていない人には _middleware.ts が 401 を返す。
// 入れ方：npm run kokugo:michi:upload（scripts/kokugo/upload-michi.mjs）

import type { Data, Env } from "../_middleware";

const JSON_NAME = /^[a-z0-9-]+\.json$/;
const IMG_NAME = /^[0-9a-f]{16}\.jpg$/;

export const onRequestGet: PagesFunction<Env, "path", Data> = async ({ request, env, params }) => {
  const parts = ([] as string[]).concat(params.path ?? []);
  const notFound = () => Response.json({ error: "not found" }, { status: 404 });

  if (parts.length === 1 && JSON_NAME.test(parts[0])) {
    // D1 は1つの文が 100KB までなので、小分け（<name>~00, ~01 …）にして入れてある。順につなぐ
    const rows = await env.DB.prepare("SELECT body FROM private_files WHERE path LIKE ? ORDER BY path")
      .bind(`kokugo-michi/${parts[0]}~%`)
      .all<{ body: string }>()
      .catch(() => null);
    if (rows?.results.length)
      return new Response(rows.results.map((r) => r.body).join(""), { headers: { "Content-Type": "application/json", "Cache-Control": "private, no-cache" } });
  } else if (parts.length === 2 && parts[0] === "img" && IMG_NAME.test(parts[1])) {
    const obj = await env.PRIVATE?.get(`kokugo-michi/img/${parts[1]}`).catch(() => null);
    // 名前は中身のハッシュなので、ずっと同じ（端末に長く覚えさせてよい）
    if (obj) return new Response(obj.body, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=31536000, immutable" } });
  } else return notFound();

  // 手元（npm run pages）では out/api/kokugo-michi/ のコピーを返す
  if (env.ASSETS) {
    const res = await env.ASSETS.fetch(request);
    if (res.ok) return res;
  }
  return notFound();
};
