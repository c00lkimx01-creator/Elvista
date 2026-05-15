# Elvista

YouTube視聴サービスサイト（Render デプロイ用）。

## ローカル起動
```
cd elvista
npm install
npm start
```
http://localhost:3000 → /login.html へリダイレクト。
ログインパスワード: `elvips`

## Render デプロイ
- New → Web Service → このリポジトリを接続
- Root Directory: `elvista`
- Build: `npm install`
- Start: `npm start`

または `elvista/render.yaml` を Blueprint として読み込む。

## ページ
- `login.html` — ログイン画面（パスワード `elvips`）
- `home.html` — 検索欄 + トレンド一覧（Invidious から取得）
- `search.html` — 検索 / トレンド / 履歴 / 登録チャンネル（バーUI）
- `watch.html` — 動画再生（`https://nkys-yt-dlp5.onrender.com/api/video/{id}`）
