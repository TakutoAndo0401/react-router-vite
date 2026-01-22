/**
 * APIエラーの判定や表示用メッセージを共通化するユーティリティ
 *
 * このファイルでは、API通信で発生するエラーを適切に処理するための
 * 共通関数を提供します。
 *
 * 主な役割:
 * - Axiosのキャンセル判定（通信を中断した場合の判定）
 * - 画面に表示する安全なエラーメッセージの生成
 * - 重大なエラー（500系など）をルーターに伝播させる判定
 */

/**
 * 通信がキャンセルされたかどうかを判定する関数
 *
 * ユーザーが画面遷移した際など、不要になった通信を中断した場合に
 * Axiosは特殊なエラーを返します。この関数でそれを識別できます。
 *
 * @param {unknown} error - チェックするエラーオブジェクト
 * @returns {boolean} キャンセルされた通信の場合true、それ以外はfalse
 *
 * @example
 * if (isCanceledRequest(error)) {
 *   // キャンセルは正常な動作なので、エラー表示しない
 *   return;
 * }
 */
export function isCanceledRequest(error) {
  // ?. はオプショナルチェーン: errorがnullやundefinedでもエラーにならない
  return error?.name === "CanceledError" || error?.code === "ERR_CANCELED";
}

/**
 * UIに表示するためのエラーメッセージを生成する関数
 *
 * APIから返されたエラーを分析して、ユーザーに表示するための
 * わかりやすいメッセージを取得します。
 *
 * 優先順位:
 * 1. サーバーが返したメッセージ（response.data.message）
 * 2. エラーオブジェクト自体のメッセージ（error.message）
 * 3. 汎用的なエラーメッセージ（上記がない場合のフォールバック）
 *
 * @param {unknown} error - APIエラーオブジェクト
 * @returns {string} 画面に表示するエラーメッセージ
 *
 * @example
 * const message = getErrorMessage(error);
 * alert(message); // "商品が見つかりませんでした" など
 */
export function getErrorMessage(error) {
  // || は「左側がfalsy（空やundefined）なら右側を使う」という意味
  return (
    error?.response?.data?.message || // サーバーからのメッセージを優先
    error?.message || // 次にエラー自体のメッセージ
    "予期しないエラーが発生しました。" // 最後のフォールバック
  );
}

/**
 * 重大なHTTPエラーをルーターのエラーハンドリングに伝播させるかを判定する関数
 *
 * エラーの種類によって、コンポーネント内で処理するか、
 * アプリ全体のエラーページ（500エラーページなど）で処理するかを決定します。
 *
 * 判定ルール:
 * - 404エラー: コンポーネント内で処理（false）
 * - 500系エラーやその他のHTTPエラー: エラーページで処理（true）
 * - ネットワークエラー（通信失敗）: エラーページで処理（true）
 * - それ以外: コンポーネント内で処理（false）
 *
 * @param {unknown} error - チェックするエラーオブジェクト
 * @returns {boolean} ルーターに伝播させる場合true、コンポーネントで処理する場合false
 *
 * @example
 * if (shouldBubbleToRouteError(error)) {
 *   throw error; // ルーターのエラーハンドラーに渡す
 * } else {
 *   setError(getErrorMessage(error)); // コンポーネント内で表示
 * }
 */
export function shouldBubbleToRouteError(error) {
  const status = error?.response?.status;

  // 404エラーは「データが見つからない」だけなので、コンポーネントで処理
  if (status === 404) {
    return false;
  }

  // 404以外のHTTPステータスコード（500系など）はエラーページで表示
  if (status != null) {
    return true;
  }

  // error.requestが存在 = 通信は試みたがレスポンスなし（ネットワークエラー）
  if (error?.request) {
    return true;
  }

  // その他のエラー（設定ミスなど）はコンポーネントで処理
  return false;
}
