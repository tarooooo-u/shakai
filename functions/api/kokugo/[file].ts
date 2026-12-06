// GET /api/kokugo/<file>.json … 国語の問題データ（過去問の本文・選択肢）。
// git に入れないので静的ファイルにはせず、D1 の private_files 表（path = kokugo/<file>.json）から返す。
// 入れ方：npm run kokugo:upload（private/kokugo/upload.sql）。ログインしていない人には _middleware.ts が 401 を返す。

import type { Data, Env } from "../_middleware";

const NAME = /^[a-z0-9-]+\.json$/;

export const onRequestGet: PagesFunction<Env, "file", Data> = async ({ request, env, params }) => {
  const file = String(params.file);
  if (!NAME.test(file)) return Response.json({ error: "not found" }, { status: 404 });

  const row = await env.DB.prepare("SELECT body FROM private_files WHERE path = ?")
    .bind(`kokugo/${file}`)
    .first<{ body: string }>()
    .catch(() => null);
  if (row) {
    return new Response(row.body, {
      headers: { "Content-Type": "application/json", "Cache-Control": "private, no-cache" },
    });
  }
  // 手元（npm run pages）では out/api/kokugo/ のコピーを返す
  if (env.ASSETS) {
    const res = await env.ASSETS.fetch(request);
    if (res.ok) return res;
  }
  return Response.json({ error: "not found" }, { status: 404 });
};
