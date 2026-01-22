/**
 * Axiosの設定ファイル
 *
 * @description
 * このファイルでは、アプリケーション全体で使用するAxiosの共通設定を行います。
 * インターセプター（interceptor）を使って、すべてのAPI通信に対して
 * 統一的な処理を追加できます。
 *
 * 【インターセプターとは？】
 * API通信の「途中で割り込む」仕組みです。
 * 例えるなら、郵便局の配達前検査のようなもの：
 * - リクエストインターセプター: 手紙を送る前に確認（切手を貼る、住所を確認）
 * - レスポンスインターセプター: 手紙が届いた後に確認（中身を検査、エラーチェック）
 *
 * 【メリット】
 * 1. 共通処理の一元管理
 *    → 各コンポーネントで同じコードを書かなくて済む
 * 2. 認証トークンの自動付与
 *    → ログイン情報を毎回手動で追加する必要がない
 * 3. エラーハンドリングの統一
 *    → エラー発生時の処理を一箇所で管理できる
 * 4. ログ出力の自動化
 *    → デバッグが簡単になる
 * 5. ローディング状態の管理
 *    → 通信中かどうかを自動で検知できる
 *
 * @see https://axios-http.com/ja/docs/interceptors
 */

// axios: HTTPリクエスト（API通信）を行うためのライブラリ
import axios from "axios";

/**
 * Axiosのカスタムインスタンスを作成
 *
 * @description
 * axios.create()で新しいAxiosインスタンスを作成します。
 * これにより、元のaxiosに影響を与えずに独自の設定を追加できます。
 *
 * 【なぜカスタムインスタンスを作るのか？】
 * 例えば、複数のAPIサーバーと通信する場合：
 * - apiClient: 自社のAPIサーバー用（https://api.example.com）
 * - thirdPartyClient: 外部API用（https://dummyjson.com）
 * それぞれに異なる設定（タイムアウト、ヘッダーなど）を適用できます。
 *
 * @see https://axios-http.com/ja/docs/instance
 */
const apiClient = axios.create({
  // baseURL: すべてのリクエストの基準となるURL
  // 例: baseURL が "https://api.example.com" の場合
  //     apiClient.get("/users") → "https://api.example.com/users" にリクエスト
  //
  // このアプリではダミーAPIを利用するため、baseURLを設定
  // これにより、各コンポーネントでURLを短く書けます
  baseURL: "https://dummyjson.com",

  // timeout: リクエストのタイムアウト時間（ミリ秒）
  // 10000ms = 10秒間レスポンスがない場合、自動的にエラーにする
  //
  // なぜ必要？
  // - サーバーが応答しない場合、永遠に待ち続けるのを防ぐ
  // - ユーザー体験の向上（長時間待たせない）
  timeout: 10000,

  // headers: すべてのリクエストに共通で付与するHTTPヘッダー
  //
  // Content-Type: 送信するデータの形式を指定
  // "application/json" = JSON形式のデータを送信します
  //
  // 【HTTPヘッダーとは？】
  // HTTPリクエストの「メタ情報」です。
  // 手紙に例えると：
  // - 宛先（URL）: どこに送るか
  // - 内容（body）: 本文
  // - ヘッダー: 封筒に書く情報（送り主、郵便番号など）
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * リクエストインターセプター
 *
 * @description
 * すべてのAPIリクエストが送信される「前」に実行される処理です。
 * ここで共通の処理（認証トークンの追加、ログ出力など）を行います。
 *
 * 【処理の流れ】
 * 1. コンポーネントで apiClient.get("/users") を実行
 * 2. ↓ この関数が割り込む（インターセプト）
 * 3. リクエスト前の処理（トークン追加、ログ出力など）
 * 4. ↓ 処理が完了したら return config で次に進む
 * 5. 実際にAPIリクエストが送信される
 *
 * @param {Object} config - Axiosのリクエスト設定オブジェクト
 * @param {string} config.url - リクエストURL
 * @param {string} config.method - HTTPメソッド（GET, POST, PUT, DELETEなど）
 * @param {Object} config.headers - HTTPヘッダー
 * @param {any} config.data - リクエストボディ（POSTやPUTの場合）
 * @returns {Object} 変更後のconfig（必ず返す必要があります）
 *
 * @see https://axios-http.com/ja/docs/interceptors
 */
apiClient.interceptors.request.use(
  // onFulfilled: リクエストが正常に作成できた場合に実行される関数
  function onFulfilled(config) {
    // ===================================
    // 1. ログ出力（開発時のデバッグ用）
    // ===================================
    console.log("🚀 [リクエスト開始]", {
      // HTTPメソッド（GET, POST, PUT, DELETEなど）
      method: config.method?.toUpperCase(),
      // リクエストURL
      url: config.url,
      // 送信するデータ（POST/PUTの場合）
      data: config.data,
    });

    // ===================================
    // 2. 認証トークンの自動付与
    // ===================================
    // 【実際のプロジェクトでの使い方】
    // ログイン時にlocalStorageに保存したトークンを
    // すべてのAPIリクエストに自動的に追加します。
    //
    // 例: ログイン成功時
    // localStorage.setItem("authToken", "abc123xyz");
    //
    // その後のAPIリクエストでは自動的に：
    // Authorization: Bearer abc123xyz
    // というヘッダーが追加されます。
    //
    // 現在はコメントアウト（必要に応じて有効化してください）
    /*
		const token = localStorage.getItem("authToken");
		if (token) {
			// Authorizationヘッダーを追加
			// Bearer: トークン認証の標準的な形式
			config.headers.Authorization = `Bearer ${token}`;
		}
		*/

    // ===================================
    // 3. カスタムヘッダーの追加
    // ===================================
    // 例: リクエストIDを追加（サーバー側のログと紐付けるため）
    // config.headers["X-Request-ID"] = crypto.randomUUID();

    // ===================================
    // 4. タイムスタンプの記録
    // ===================================
    // リクエスト開始時刻を記録（レスポンス時に処理時間を計算するため）
    config.metadata = { startTime: new Date() };

    // ===================================
    // 重要: configを返す
    // ===================================
    // 変更したconfigを返すことで、次の処理（実際のAPIリクエスト）に進みます。
    // return を忘れるとリクエストが送信されません！
    return config;
  },

  // onRejected: リクエストの作成中にエラーが発生した場合に実行される関数
  // （通常はほとんど発生しません）
  function onRejected(error) {
    // エラーログを出力
    console.error("❌ [リクエストエラー]", error);

    // エラーを次の処理（catch文）に渡す
    // Promise.reject()を返すことで、コンポーネント側のcatch文でエラーを捕捉できます
    return Promise.reject(error);
  },
);

/**
 * レスポンスインターセプター
 *
 * @description
 * APIリクエストのレスポンスを受け取った「後」に実行される処理です。
 * 成功時とエラー時で異なる処理を行います。
 *
 * 【処理の流れ】
 * 1. APIサーバーからレスポンスが返ってくる
 * 2. ↓ この関数が割り込む（インターセプト）
 * 3. レスポンス後の処理（ログ出力、エラーチェックなど）
 * 4. ↓ 処理が完了したら return response で次に進む
 * 5. コンポーネントで response.data を使える
 *
 * @param {Object} response - Axiosのレスポンスオブジェクト
 * @param {any} response.data - レスポンスボディ（APIから返されたデータ）
 * @param {number} response.status - HTTPステータスコード（200, 404, 500など）
 * @param {string} response.statusText - ステータスメッセージ（"OK", "Not Found"など）
 * @param {Object} response.headers - レスポンスヘッダー
 * @param {Object} response.config - リクエスト時の設定（request interceptorで設定したもの）
 * @returns {Object} レスポンスオブジェクト
 *
 * @param {Object} error - エラーオブジェクト
 * @param {Object} error.response - サーバーからのエラーレスポンス（ステータスコード4xx, 5xxの場合）
 * @param {Object} error.request - リクエストは送信されたがレスポンスがない場合
 * @param {string} error.message - エラーメッセージ
 * @returns {Promise} 拒否されたPromise
 *
 * @see https://axios-http.com/ja/docs/interceptors
 */
apiClient.interceptors.response.use(
  // onFulfilled: レスポンスが成功（ステータスコード2xx）の場合に実行される関数
  function onFulfilled(response) {
    // ===================================
    // 1. 処理時間の計算
    // ===================================
    // リクエストインターセプターで記録した開始時刻から経過時間を計算
    const endTime = new Date();
    const startTime = response.config.metadata?.startTime;
    const duration = startTime ? endTime - startTime : 0;

    // ===================================
    // 2. 成功ログの出力
    // ===================================
    console.log("✅ [レスポンス成功]", {
      // HTTPメソッド
      method: response.config.method?.toUpperCase(),
      // リクエストURL
      url: response.config.url,
      // HTTPステータスコード（200, 201など）
      status: response.status,
      // ステータスメッセージ（"OK"など）
      statusText: response.statusText,
      // 処理時間（ミリ秒）
      duration: `${duration}ms`,
      // レスポンスデータ（APIから返されたデータ）
      data: response.data,
    });

    // ===================================
    // 3. レスポンスデータの変換（必要に応じて）
    // ===================================
    // 例: APIのレスポンス形式を統一する
    // サーバーから { success: true, result: {...} } の形式で返ってくる場合
    // response.data = response.data.result;

    // ===================================
    // 重要: responseを返す
    // ===================================
    // レスポンスをそのまま返すことで、コンポーネント側で使えるようになります
    // return を忘れるとコンポーネントでデータを受け取れません！
    return response;
  },

  // onRejected: レスポンスがエラー（ステータスコード4xx, 5xx）の場合に実行される関数
  function onRejected(error) {
    // ===================================
    // キャンセルエラーのチェック（早期リターン）
    // ===================================
    // CanceledError: リクエストが意図的にキャンセルされた場合
    // → これはエラーではなく、正常な動作（例: ページ遷移時に前のリクエストをキャンセル）
    // → ログを出力せず、そのままエラーを返す
    if (error.name === "CanceledError" || error.code === "ERR_CANCELED") {
      // キャンセルエラーはそのまま返す（ログ出力やエラーメッセージの変換は行わない）
      return Promise.reject(error);
    }

    // ===================================
    // エラーの種類を判定
    // ===================================

    // error.response がある場合：
    // サーバーからエラーレスポンスが返ってきた（ステータスコード4xx, 5xx）
    if (error.response) {
      // エラーログの出力
      console.error("❌ [レスポンスエラー]", {
        // HTTPメソッド
        method: error.config?.method?.toUpperCase(),
        // リクエストURL
        url: error.config?.url,
        // HTTPステータスコード（400, 401, 404, 500など）
        status: error.response.status,
        // ステータスメッセージ（"Bad Request", "Unauthorized"など）
        statusText: error.response.statusText,
        // サーバーから返されたエラーデータ
        data: error.response.data,
      });

      // ===================================
      // ステータスコード別のエラー処理
      // ===================================

      // 401 Unauthorized: 認証エラー
      // → ログイン情報が無効または期限切れ
      if (error.response.status === 401) {
        console.warn("⚠️ 認証エラー: ログインが必要です");

        // 【実際のプロジェクトでの使い方】
        // ログイン画面にリダイレクト
        // localStorage.removeItem("authToken");
        // window.location.href = "/login";
      }

      // 403 Forbidden: 認可エラー
      // → ログインはしているが、このリソースにアクセスする権限がない
      if (error.response.status === 403) {
        console.warn("⚠️ アクセス権限がありません");

        // エラーページにリダイレクトなど
        // window.location.href = "/forbidden";
      }

      // 404 Not Found: リソースが見つからない
      if (error.response.status === 404) {
        console.warn("⚠️ リソースが見つかりません");
      }

      // 500 Internal Server Error: サーバー内部エラー
      if (error.response.status >= 500) {
        console.error("⚠️ サーバーエラーが発生しました");

        // エラー通知を表示するなど
        // alert("サーバーエラーが発生しました。しばらくしてから再度お試しください。");
      }
    }
    // error.request がある場合：
    // リクエストは送信されたが、レスポンスが返ってこなかった
    // （ネットワークエラー、タイムアウトなど）
    else if (error.request) {
      console.error("❌ [ネットワークエラー]", {
        message: "サーバーからレスポンスがありません",
        // リクエスト情報
        request: error.request,
      });

      // 【実際のプロジェクトでの使い方】
      // ネットワークエラーの通知を表示
      // alert("ネットワークエラー: インターネット接続を確認してください");
    }
    // その他のエラー：
    // リクエストの設定中にエラーが発生した場合
    else {
      console.error("❌ [エラー]", {
        message: error.message,
      });
    }

    // ===================================
    // エラーメッセージのカスタマイズ
    // ===================================
    // サーバーから返されたエラーメッセージを使いやすい形に変換
    // 例: { message: "Invalid input" } → "入力内容が正しくありません"

    // error.response?.data?.message があれば使用、なければデフォルトメッセージ
    const customError = {
      ...error,
      userMessage: error.response?.data?.message || "エラーが発生しました",
    };

    // ===================================
    // 重要: エラーを返す
    // ===================================
    // Promise.reject()を返すことで、コンポーネント側のcatch文でエラーを捕捉できます
    // これを忘れるとコンポーネント側でエラーハンドリングができません！
    return Promise.reject(customError);
  },
);

/**
 * 設定済みのAxiosインスタンスをエクスポート
 *
 * @description
 * このインスタンスを使うことで、上記で設定した
 * すべてのインターセプター（共通処理）が自動的に適用されます。
 *
 * 【使い方】
 * // 他のファイルでインポート
 * import apiClient from "./lib/axios";
 *
 * // 通常のaxiosと同じように使える（インターセプターが自動適用される）
 * const response = await apiClient.get("/users");
 * const result = await apiClient.post("/users", { name: "太郎" });
 *
 * @example
 * // 商品一覧を取得
 * const response = await apiClient.get("https://dummyjson.com/products");
 *
 * // 商品を作成
 * const newProduct = await apiClient.post("https://dummyjson.com/products/add", {
 *   title: "新商品",
 *   price: 1000,
 * });
 */
export default apiClient;
