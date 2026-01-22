import { useEffect, useState } from "react";
import { getErrorMessage, isCanceledRequest } from "../lib/apiErrorUtils";
import apiClient from "../lib/axios";

/**
 * 商品詳細を取得するカスタムフック
 *
 * 指定されたIDの商品データをAPIから取得し、
 * ローディング状態とエラー状態を管理します。
 * コンポーネントのアンマウント時には通信をキャンセルします。
 *
 * @param {string | undefined} id - 商品ID（URLパラメータから取得）
 * @returns {Object} フックの戻り値
 * @returns {Object|null} returns.product - 取得した商品データ（取得前はnull）
 * @returns {boolean} returns.loading - データ取得中かどうか
 * @returns {string|null} returns.error - エラーメッセージ（エラーがない場合はnull）
 * @returns {unknown|null} returns.errorObject - エラーオブジェクト（判定用）
 *
 * @example
 * const { product, loading, error, errorObject } = useProduct(id);
 *
 * if (loading) return <div>読み込み中...</div>;
 * if (error) return <div>{error}</div>;
 * return <div>{product.name}</div>;
 */
function useProduct(id) {
  // 取得した商品データを保持（初期値: null = データなし）
  const [product, setProduct] = useState(null);

  // データ取得中かどうかを管理（初期値: true = 取得開始）
  const [loading, setLoading] = useState(true);

  // エラーメッセージを管理（初期値: null = エラーなし）
  const [error, setError] = useState(null);

  // エラーオブジェクトを保持（404判定や詳細表示用）
  const [errorObject, setErrorObject] = useState(null);

  // idが変更されたら商品データを取得（idが依存配列に含まれる）
  useEffect(() => {
    // IDが指定されていない場合は早期リターン
    if (!id) {
      setProduct(null);
      setLoading(false);
      setError("商品IDが見つかりませんでした。");
      setErrorObject(null);
      return undefined;
    }

    // 通信をキャンセルするためのコントローラー（画面遷移時などに使用）
    const abortController = new AbortController();

    // 商品データを取得する非同期関数
    const fetchProduct = async () => {
      try {
        setLoading(true); // ローディング開始
        setError(null); // 前回のエラーをクリア
        setErrorObject(null);

        // APIリクエストを送信（キャンセル可能なsignalを渡す）
        const response = await apiClient.get(`/products/${id}`, {
          signal: abortController.signal,
        });

        setProduct(response.data); // 取得したデータを保存
      } catch (err) {
        // キャンセルされた通信はエラーとして扱わない
        if (isCanceledRequest(err)) {
          return;
        }

        setErrorObject(err);
        setError(getErrorMessage(err));
      } finally {
        // 成功・失敗に関わらず、ローディングを終了
        setLoading(false);
      }
    };

    fetchProduct();

    // クリーンアップ関数: コンポーネントのアンマウント時や次のuseEffect実行前に実行される
    return () => {
      abortController.abort(); // 進行中の通信をキャンセル
    };
  }, [id]); // idが変わるたびにこのuseEffectが再実行される

  return { product, loading, error, errorObject };
}

export default useProduct;
