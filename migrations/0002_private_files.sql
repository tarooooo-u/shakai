-- git に入れないデータ（国語の過去問の本文・選択肢など）を置く表。
-- private/kokugo/upload.sql（npm run kokugo:upload）で入れ、functions/api/kokugo/[file].ts がログインした人にだけ返す。
CREATE TABLE IF NOT EXISTS private_files (
  path TEXT PRIMARY KEY,
  body TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
