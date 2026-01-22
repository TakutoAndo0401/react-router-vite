import { useEffect, useState } from "react";
import { getErrorMessage, isCanceledRequest } from "../lib/apiErrorUtils";
import apiClient from "../lib/axios";

/**
 * 商品一覧を取得するカスタムフック
 *
 * コンポーネントのマウント時に全商品データをAPIから取得し、
 * ローディング状態とエラー状態を管理します。
 * コンポーネントのアンマウント時には通信をキャンセルします。
 *
 * 目的: Containerコンポーネントからデータ取得の責務を分離し、
 * ロジックの再利用性とテストのしやすさを向上させる。
 *
 * @returns {Object} フックの戻り値
 * @returns {Array} returns.products - 取得した商品データの配列
 * @returns {boolean} returns.loading - データ取得中かどうか
 * @returns {string|null} returns.error - エラーメッセージ（エラーがない場合はnull）
 * @returns {unknown|null} returns.errorObject - エラーオブジェクト（判定用）
 *
 * @example
 * const { products, loading, error, errorObject } = useProducts();
 *
 * if (loading) return <div>読み込み中...</div>;
 * if (error) return <div>{error}</div>;
 * return <ul>{products.map(p => <li key={p.id}>{p.name}</li>)}</ul>;
 */
function useProducts() {
  // 取得した商品一覧を保持（初期値: 空配列）
  const [products, setProducts] = useState([]);

  // データ取得中かどうかを管理（初期値: true = 取得開始）
  const [loading, setLoading] = useState(true);

  // エラーメッセージを管理（初期値: null = エラーなし）
  const [error, setError] = useState(null);

  // エラーオブジェクトを保持（404判定や詳細表示用）
  const [errorObject, setErrorObject] = useState(null);

  // コンポーネントのマウント時に一度だけ商品一覧を取得（依存配列が空配列）
  useEffect(() => {
    // 通信をキャンセルするためのコントローラー（画面遷移時などに使用）
    const abortController = new AbortController();

    // 商品一覧を取得する非同期関数
    const fetchProducts = async () => {
      try {
        setLoading(true); // ローディング開始
        setError(null); // 前回のエラーをクリア
        setErrorObject(null);

        // APIリクエストを送信（キャンセル可能なsignalを渡す）
        const response = await apiClient.get("/products", {
          signal: abortController.signal,
        });

        // レスポンスから商品配列を取得（なければ空配列）
        setProducts(response.data.products || []);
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

    fetchProducts();

    // クリーンアップ関数: コンポーネントのアンマウント時に実行される
    return () => {
      abortController.abort(); // 進行中の通信をキャンセル
    };
  }, []); // 空配列 = マウント時に1回だけ実行

  return { products, loading, error, errorObject };
}

export default useProducts;
