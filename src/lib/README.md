# Axiosインターセプターについて

このドキュメントでは、`axios.js`で実装されているインターセプターの仕組みと使い方を説明します。

## 📚 目次

1. [インターセプターとは？](#インターセプターとは)
2. [メリット](#メリット)
3. [実装内容](#実装内容)
4. [使い方](#使い方)
5. [動作確認](#動作確認)
6. [カスタマイズ方法](#カスタマイズ方法)

## インターセプターとは？

インターセプター（Interceptor）は、API通信の**途中で割り込んで処理を追加する**仕組みです。

### 身近な例え

郵便局の配達システムに例えると：

- **リクエストインターセプター** = 手紙を送る前の検査
  - 切手が貼られているか確認
  - 宛先が正しいか確認
  - 必要なスタンプを押す

- **レスポンスインターセプター** = 手紙が届いた後の検査
  - 配達成功を記録
  - エラーがあれば送り主に通知
  - 配達時間を記録

### プログラムでの動作

```
コンポーネント
    ↓
    | リクエスト送信（例: apiClient.get("/users")）
    ↓
[リクエストインターセプター] 👈 ここで割り込み！
    | - トークンを自動追加
    | - ログを出力
    | - タイムスタンプ記録
    ↓
サーバーへリクエスト送信
    ↓
サーバーからレスポンス受信
    ↓
[レスポンスインターセプター] 👈 ここで割り込み！
    | - 処理時間を計算
    | - ログを出力
    | - エラーをチェック
    ↓
コンポーネントで受け取り
```

## メリット

### 1. 共通処理の一元管理

各コンポーネントで同じコードを繰り返し書く必要がありません。

**インターセプター無し（悪い例）：**

```jsx
// 商品一覧コンポーネント
const response = await axios.get("/products", {
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("token")}`,
  },
});
console.log("リクエスト送信:", response);

// 商品詳細コンポーネント
const response = await axios.get(`/products/${id}`, {
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("token")}`,
  },
});
console.log("リクエスト送信:", response);

// 商品登録コンポーネント
const response = await axios.post("/products", data, {
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("token")}`,
  },
});
console.log("リクエスト送信:", response);
```

同じコードが何度も登場しています...😰

**インターセプター有り（良い例）：**

```jsx
// 商品一覧コンポーネント
const response = await apiClient.get("/products");

// 商品詳細コンポーネント
const response = await apiClient.get(`/products/${id}`);

// 商品登録コンポーネント
const response = await apiClient.post("/products", data);
```

すっきり！共通処理は`axios.js`で一箇所に集約されています。✨

### 2. 認証トークンの自動付与

ログイン後、すべてのAPIリクエストに自動的にトークンを付与できます。

```javascript
// リクエストインターセプターで自動追加
const token = localStorage.getItem("authToken");
if (token) {
  config.headers.Authorization = `Bearer ${token}`;
}
```

### 3. エラーハンドリングの統一

エラーが発生した時の処理を一箇所で管理できます。

```javascript
// 401エラー（認証切れ）の場合、自動的にログイン画面へ
if (error.response?.status === 401) {
  localStorage.removeItem("authToken");
  window.location.href = "/login";
}
```

### 4. ログ出力の自動化

開発中のデバッグが簡単になります。

すべてのAPIリクエスト・レスポンスが自動的にコンソールに出力されます：

```
🚀 [リクエスト開始] { method: 'GET', url: 'https://dummyjson.com/products' }
✅ [レスポンス成功] { status: 200, duration: '245ms', data: {...} }
```

### 5. 処理時間の計測

API通信にかかった時間を自動的に記録できます。

```javascript
// リクエストインターセプター: 開始時刻を記録
config.metadata = { startTime: new Date() };

// レスポンスインターセプター: 処理時間を計算
const duration = new Date() - response.config.metadata.startTime;
console.log(`処理時間: ${duration}ms`);
```

## 実装内容

`src/lib/axios.js`には以下の機能が実装されています：

### リクエストインターセプター

- ✅ リクエスト開始ログの出力
- ✅ 認証トークンの自動付与（コメントアウト、必要に応じて有効化）
- ✅ タイムスタンプの記録（処理時間計測用）
- ✅ 共通ヘッダーの自動付与（Content-Type: application/json）

### レスポンスインターセプター

- ✅ レスポンス成功ログの出力
- ✅ 処理時間の計算と表示
- ✅ ステータスコード別のエラー処理
  - 401 Unauthorized（認証エラー）
  - 403 Forbidden（認可エラー）
  - 404 Not Found（リソースが見つからない）
  - 500+ Server Error（サーバーエラー）
- ✅ ネットワークエラーの検出
- ✅ エラーメッセージのカスタマイズ

## 使い方

### 基本的な使い方

```jsx
// 1. apiClientをインポート
import apiClient from "../../lib/axios";

// 2. 通常のaxiosと同じように使う（インターセプターが自動適用される）
const response = await apiClient.get("/products");
const data = await apiClient.post("/products", { name: "商品名" });
```

### GET リクエスト

```jsx
// 商品一覧を取得
const response = await apiClient.get("https://dummyjson.com/products");
console.log(response.data);

// 商品詳細を取得
const response = await apiClient.get(`https://dummyjson.com/products/${id}`);
console.log(response.data);
```

### POST リクエスト

```jsx
// 新規商品を作成
const newProduct = await apiClient.post(
  "https://dummyjson.com/products/add",
  {
    title: "新商品",
    price: 1000,
    description: "商品の説明",
  }
);
```

### PUT リクエスト

```jsx
// 商品を更新
const updatedProduct = await apiClient.put(
  `https://dummyjson.com/products/${id}`,
  {
    title: "更新された商品名",
    price: 1500,
  }
);
```

### DELETE リクエスト

```jsx
// 商品を削除
await apiClient.delete(`https://dummyjson.com/products/${id}`);
```

### エラーハンドリング

```jsx
try {
  const response = await apiClient.get("/products");
  console.log(response.data);
} catch (error) {
  // インターセプターでカスタマイズされたエラーメッセージ
  console.error(error.userMessage);
  
  // サーバーからのレスポンス（4xx, 5xxエラー）
  if (error.response) {
    console.log("ステータスコード:", error.response.status);
    console.log("エラーデータ:", error.response.data);
  }
  // ネットワークエラー（サーバーから応答がない）
  else if (error.request) {
    console.log("ネットワークエラーが発生しました");
  }
  // その他のエラー
  else {
    console.log("エラー:", error.message);
  }
}
```

## 動作確認

### 1. 開発サーバーを起動

```bash
pnpm dev
```

### 2. ブラウザで確認

1. http://localhost:5173/products にアクセス
2. ブラウザの開発者ツールを開く（F12キー）
3. コンソールタブを確認

### 3. 確認できるログ

商品一覧ページにアクセスすると、以下のようなログが表示されます：

```
🚀 [リクエスト開始] {
  method: "GET",
  url: "https://dummyjson.com/products",
  data: undefined
}

✅ [レスポンス成功] {
  method: "GET",
  url: "https://dummyjson.com/products",
  status: 200,
  statusText: "OK",
  duration: "245ms",
  data: { products: [...], total: 100, ... }
}
```

商品を削除する場合：

```
🚀 [リクエスト開始] {
  method: "DELETE",
  url: "https://dummyjson.com/products/1",
  data: undefined
}

✅ [レスポンス成功] {
  method: "DELETE",
  url: "https://dummyjson.com/products/1",
  status: 200,
  statusText: "OK",
  duration: "189ms",
  data: { id: 1, isDeleted: true, ... }
}
```

エラーが発生した場合：

```
🚀 [リクエスト開始] {
  method: "GET",
  url: "https://dummyjson.com/products/999999",
  data: undefined
}

❌ [レスポンスエラー] {
  method: "GET",
  url: "https://dummyjson.com/products/999999",
  status: 404,
  statusText: "Not Found",
  data: { message: "Product not found" }
}

⚠️ リソースが見つかりません
```

## カスタマイズ方法

### 認証トークンの自動付与を有効化

`src/lib/axios.js`の以下の部分のコメントを外してください：

```javascript
// リクエストインターセプター内
const token = localStorage.getItem("authToken");
if (token) {
  config.headers.Authorization = `Bearer ${token}`;
}
```

### 401エラーで自動ログアウトを有効化

`src/lib/axios.js`の以下の部分のコメントを外してください：

```javascript
// レスポンスインターセプター内
if (error.response?.status === 401) {
  console.warn("⚠️ 認証エラー: ログインが必要です");
  localStorage.removeItem("authToken");
  window.location.href = "/login";
}
```

### baseURLの設定

すべてのリクエストで共通のベースURLを使用する場合：

```javascript
const apiClient = axios.create({
  baseURL: "https://api.example.com", // コメントを外して設定
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// これ以降、相対パスでリクエストできる
await apiClient.get("/products"); // → https://api.example.com/products
await apiClient.get("/users");    // → https://api.example.com/users
```

### タイムアウト時間の変更

デフォルトは10秒（10000ms）ですが、変更できます：

```javascript
const apiClient = axios.create({
  timeout: 5000, // 5秒に変更
  // ...
});
```

### カスタムヘッダーの追加

すべてのリクエストに共通のヘッダーを追加する場合：

```javascript
// リクエストインターセプター内
config.headers["X-Custom-Header"] = "カスタム値";
config.headers["X-App-Version"] = "1.0.0";
```

## 参考リンク

- [Axiosインターセプター公式ドキュメント](https://axios-http.com/ja/docs/interceptors)
- [Axios公式ドキュメント](https://axios-http.com/ja/docs/intro)
- [MDN - Fetch API](https://developer.mozilla.org/ja/docs/Web/API/Fetch_API)
- [MDN - Promise](https://developer.mozilla.org/ja/docs/Web/JavaScript/Reference/Global_Objects/Promise)

## トラブルシューティング

### Q. ログが表示されない

**A.** ブラウザの開発者ツール（F12）のコンソールタブを確認してください。コンソールのフィルターが「エラー」だけになっていないか確認してください。

### Q. エラーが発生してもログアウトされない

**A.** `src/lib/axios.js`の401エラー処理部分がコメントアウトされています。必要に応じてコメントを外してください。

### Q. すべてのリクエストでトークンが送信されない

**A.** `src/lib/axios.js`の認証トークン自動付与部分がコメントアウトされています。コメントを外して有効化してください。

### Q. インターセプターが適用されない

**A.** `import axios from "axios"`ではなく、`import apiClient from "../../lib/axios"`をインポートしているか確認してください。

## まとめ

インターセプターを使うことで：

✅ コードの重複を減らせる
✅ 保守性が向上する
✅ エラーハンドリングが統一される
✅ デバッグが簡単になる
✅ 認証処理を一箇所で管理できる

初めは複雑に感じるかもしれませんが、一度設定すれば全体のコード量が減り、管理が楽になります！
