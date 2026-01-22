import { useCallback, useState } from "react";
import {
  getErrorMessage,
  shouldBubbleToRouteError,
} from "../lib/apiErrorUtils";

/**
 * 任意の非同期処理を「ローディング」と「エラー」で管理するカスタムフック
 *
 * API呼び出しやデータ送信など、時間がかかる処理を実行する際に、
 * 処理中の状態やエラーを簡単に管理できるようにします。
 *
 * @returns {Object} フックの戻り値
 * @returns {boolean} returns.loading - 処理中かどうか（true: 処理中, false: 待機中）
 * @returns {string|null} returns.error - エラーメッセージ（エラーがない場合はnull）
 * @returns {unknown|null} returns.errorObject - エラーオブジェクト（判定用）
 * @returns {Function} returns.run - 非同期処理を実行する関数
 *
 * @example
 * const { loading, error, run } = useAsyncAction();
 *
 * // ボタンクリック時に実行
 * const handleSubmit = async () => {
 *   const result = await run(() => apiClient.post('/products', data));
 *   if (result) {
 *     // 成功時の処理
 *   }
 * };
 */
function useAsyncAction() {
  // ローディング状態を管理（初期値: false = 待機中）
  const [loading, setLoading] = useState(false);

  // エラーメッセージを管理（初期値: null = エラーなし）
  const [error, setError] = useState(null);

  // エラーオブジェクトを保持（404判定や詳細表示用）
  const [errorObject, setErrorObject] = useState(null);

  /**
   * 非同期処理を実行する関数
   * @param {Function} action - 実行する非同期処理（Promise を返す関数）
   * @returns {Promise<any|undefined>} 処理が成功した場合はその結果、失敗した場合はundefined
   */
  const run = useCallback(
    async (action, { shouldRethrow = shouldBubbleToRouteError } = {}) => {
      // 処理開始時の準備
      setLoading(true); // ローディング表示を開始
      setError(null); // 前回のエラーをクリア
      setErrorObject(null);

      try {
        // 渡された非同期処理を実行して結果を返す
        return await action();
      } catch (err) {
        // エラーが発生した場合、エラーメッセージを保存
        setError(getErrorMessage(err));
        setErrorObject(err);
        if (shouldRethrow?.(err)) {
          return undefined;
        }
        return undefined;
      } finally {
        // 成功・失敗に関わらず、最後にローディングを終了
        setLoading(false);
      }
    },
    [],
  ); // 依存配列が空なので、この関数は再作成されない

  return { loading, error, errorObject, run };
}

export default useAsyncAction;
