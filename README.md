# 廃線記録：旧地下鉄廃駅

消えた妹を追い、封鎖された旧地下鉄駅へ。懐中電灯だけを頼りに、暗闇の奥の真相を持ち帰る VHS 録画風 3D 一人称ホラーゲームです（PC・スマホ両対応）。

## 主な特徴

- **Three.js + WebGL 3D探索**: 旧ホーム、放置車両、旧駅務室、浸水トンネル、旧指令室までシームレスにつながる4セクター構成
- **VHSポストプロセス & Web Audio音響**: 外部画像・音声ファイル不要の完全プロシージャル生成（テクスチャ・シェーダー・効果音すべて同梱）
- **PC / スマートフォン対応**:
  - **PC**: `WASD` 移動 / `Shift` 走る / `F` 懐中電灯 / `E` 調べる / マウス視点 / `Esc` ポーズ
  - **スマホ**: 左下の仮想スティックで移動 / 画面ドラッグで視点操作 / 右下ボタンで「ライト」「走る」「調べる」

## ローカルでの起動・ビルド

```bash
npm install
npm run dev
```

本番用ビルド（`dist/` 出力）:

```bash
npm run lint
npm run build
```

## GitHub での公開手順（GitHub Pages）

このリポジトリには `.github/workflows/deploy.yml` とシングルファイルビルド設定（`vite-plugin-singlefile` + `base: './'`）が含まれています。ビルドすると `dist/index.html` の**1ファイルのみ**に出力されるため、GitHub Actions での自動公開はもちろん、生成された `index.html` 1枚だけをそのまま GitHub Pages にアップロードして動かすこともできます。

1. GitHub で新しいリポジトリを作成し、このプロジェクトを `main` ブランチへプッシュします。
   ```bash
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<あなたのユーザー名>/<リポジトリ名>.git
   git push -u origin main
   ```
2. GitHub リポジトリの **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選択します。
3. 自動ビルド完了後、発行された URL から PC・スマホどちらでもプレイできます。

## 構成

- `src/App.tsx`: ゲームエンジン・3Dマップ・プロシージャル素材・Web Audio音響・スマホ操作・React HUDをすべて1ファイルに統合
- `src/index.css`: Tailwind CSS・VHSフォント・タッチ制御用ベーススタイル
- `index.html`: エントリーHTML
- `.github/workflows/deploy.yml`: GitHub Pages 自動デプロイ設定
