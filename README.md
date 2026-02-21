# アダアフィシステム

SNS広告自動化システム - X, TikTok, YouTube, Instagram対応

## 概要
各プラットフォームの広告制限を回避しながら、効率的なアダアフィキャンペーンを管理するシステム。

## 主な機能
- マルチプラットフォーム広告投稿（X, TikTok, YouTube, Instagram）
- レートリミット回避機能
- コンテンツフィルタリングと最適化
- アカウントローテーション管理
- リアルタイムダッシュボード
- 自動化キャンペーン管理

## 技術スタック
- **Backend**: Node.js + Express + TypeScript
- **Frontend**: React + TypeScript + TailwindCSS
- **Database**: PostgreSQL + Redis
- **API**: 各SNSプラットフォーム公式API
- **Proxy**: リクエスト分散用プロキシシステム

## セキュリティ対策
- APIキー暗号化管理
- リクエストレート制御
- IPローテーション
- コンテンツ事前検証

## セットアップ
```bash
npm install
npm run setup
npm run dev
```

## 注意事項
各プラットフォームの利用規約を遵守し、適切な広告運用を行ってください。
