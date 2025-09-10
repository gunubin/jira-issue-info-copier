# Jira Page Info Copier - Chrome拡張機能

ConfluenceページのslugとページタイトルをワンクリックでコピーできるChrome拡張機能です。

## 機能

- 📋 ページタイトルのコピー
- 🔗 Slugのコピー
- 📄 タイトルとSlugの同時コピー（`タイトル | Slug`形式）
- 🎨 モダンなUIデザイン
- ⚡ 高速な動作

## 対応環境

- Confluence Cloud（*.atlassian.net）
- Confluence Server/Data Center
- Chrome/Edge/Brave等のChromiumベースブラウザ

## インストール方法

### 手順1: ファイルの準備

1. 新しいフォルダを作成（例：`confluence-copy-extension`）
2. 以下のファイルをフォルダに保存：
    - `manifest.json`
    - `popup.html`
    - `popup.js`
    - `content.js`
    - `icon.svg`

### 手順2: アイコンファイルの作成

`icon.svg`から以下の3つのPNGファイルを作成する必要があります：
- `icon16.png` (16x16px)
- `icon48.png` (48x48px)
- `icon128.png` (128x128px)

**簡単な作成方法：**
1. オンラインSVG→PNG変換ツール（例：[CloudConvert](https://cloudconvert.com/svg-to-png)）を使用
2. それぞれのサイズで変換してダウンロード
3. 拡張機能フォルダに保存

### 手順3: Chromeに拡張機能を追加

1. Chromeで `chrome://extensions/` を開く
2. 右上の「デベロッパーモード」をONにする
3. 「パッケージ化されていない拡張機能を読み込む」をクリック
4. 作成したフォルダを選択
5. 拡張機能が追加されたことを確認

## 使い方

1. **Confluenceページを開く**
    - 任意のConfluenceページにアクセス

2. **拡張機能アイコンをクリック**
    - ブラウザのツールバーにある拡張機能アイコンをクリック
    - ポップアップが表示され、ページ情報が自動的に取得される

3. **情報をコピー**
    - 「タイトルをコピー」：ページタイトルのみコピー
    - 「Slugをコピー」：URLのslug部分のみコピー
    - 「両方をコピー」：`タイトル | Slug`の形式でコピー

4. **確認**
    - コピー成功時は緑色のメッセージが表示される
    - エラー時は赤色のメッセージが表示される

## トラブルシューティング

### ページ情報が取得できない場合

1. **ページの再読み込み**
    - Confluenceページをリロードしてから再試行

2. **権限の確認**
    - 拡張機能の権限設定を確認
    - `chrome://extensions/` で拡張機能の詳細を開き、サイトへのアクセス権限を確認

3. **Confluenceのバージョン**
    - 古いバージョンのConfluenceでは一部のセレクタが動作しない可能性があります
    - `content.js`のセレクタを調整する必要がある場合があります

### アイコンが表示されない場合

- PNGファイルが正しく作成・配置されているか確認
- ファイル名が`manifest.json`と一致しているか確認

## カスタマイズ

### 対応URLの追加

`manifest.json`の`content_scripts`セクションで、`matches`配列に新しいURLパターンを追加できます：

```json
"matches": [
  "*://*.atlassian.net/*",
  "*://confluence.*/*",
  "*://your-confluence-domain.com/*"
]
```

### UIのカスタマイズ

`popup.html`のCSSセクションで、色やサイズを変更できます。

## セキュリティとプライバシー

- この拡張機能は、表示中のページの情報のみを取得します
- 外部サーバーへのデータ送信は行いません
- クリップボードへのコピーのみを実行します

## ライセンス

MIT License

## 更新履歴

- v1.0.0 - 初回リリース
    - 基本的なコピー機能の実装
    - Cloud/Server両対応

## フィードバック

問題や改善提案がある場合は、お気軽にご連絡ください。