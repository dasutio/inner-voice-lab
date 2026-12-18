# Inner Voice Lab — GitHub Pages 公開＆自動収集セットアップ手順

## 1. Googleスプレッドシート＆GASの設定（約2分）
1. 新しい Google スプレッドシートを作成します。
2. メニューの **「拡張機能」→「Apps Script」** を開きます。
3. 同梱の `gas_collector.gs` の中身をすべて貼り付けて保存します。
   - （任意）Discord チャンネルにも自動速報を流したい場合は、`DISCORD_WEBHOOK_URL` に Discord の Webhook URL を貼り付けます。Webhook URL はサーバー側（GAS）に隠れるため、GitHub に公開しても漏れません。
4. 右上 **「デプロイ」→「新しいデプロイ」** → 種類で **「ウェブアプリ」** を選択します。
   - 実行するユーザー：**自分**
   - アクセスできるユーザー：**全員**
5. 発行された **ウェブアプリ URL**（`https://script.google.com/macros/s/.../exec`）をコピーします。

## 2. `index.html` に URL を貼る（約30秒）
1. `index.html` を開き、`<script>` の先頭付近にある以下の行にコピーした URL を貼り付けます：
   ```js
   const COLLECTOR_ENDPOINT_URL = 'https://script.google.com/macros/s/あなたのURL/exec';
   ```

## 3. GitHub Pages で公開（約1分）
1. GitHub で新しいリポジトリ（例：`inner-voice-lab`）を作成し、`index.html` をアップロード（または push）します。
2. リポジトリの **Settings → Pages → Build and deployment** で、Source を **Deploy from a branch**、Branch を **main / (root)** にして **Save** を押します。
3. 1〜2分で `https://<ユーザー名>.github.io/inner-voice-lab/` が公開されます！

公開 URL を Discord に貼れば、PC・スマホのどちらからでも回答でき、結果が自動でスプレッドシート（＋設定していれば Discord チャンネル）に蓄積されます。
