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

このリポジトリには、ビルド済みの単一HTMLファイル（`docs/index.html`）と自動デプロイ設定（`.github/workflows/deploy.yml`）の両方が含まれています。どの公開方法を選んでもそのまま動作します。

- **方法1（標準ブランチ公開：`main` / `/ (root)` または `/docs`）**
  - GitHub リポジトリの **Settings → Pages** で `Deploy from a branch` を選択し、`main` ブランチの `/ (root)` または `/docs` を選んで保存します（`/ (root)` の場合は自動で `docs/index.html` が読み込まれます）。
- **方法2（GitHub Actions 自動ビルド公開）**
  - **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選択します。
- **方法3（1ファイルだけ別リポジトリで使う）**
  - `docs/index.html` をダウンロードし、`index.html` にリネームして単体でアップロードするだけでもそのままプレイできます。

## 構成

- `src/App.tsx`: ゲームエンジン・3Dマップ・プロシージャル素材・Web Audio音響・スマホ操作・React HUDをすべて1ファイルに統合
- `src/index.css`: Tailwind CSS・VHSフォント・タッチ制御用ベーススタイル
- `docs/index.html`: ビルド済みの単一HTMLファイル（これ1枚だけで動作）
- `index.html`: 開発用エントリー兼 GitHub Pages 自動フォールバックHTML
- `.github/workflows/deploy.yml`: GitHub Pages 自動デプロイ設定
