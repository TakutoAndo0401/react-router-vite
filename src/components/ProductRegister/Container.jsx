// Reactの組み込みフック
import { useCallback } from "react";
// React Routerのフック
import { useNavigate } from "react-router-dom";
import useAsyncAction from "../../hooks/useAsyncAction";
import useRouteErrorRedirect from "../../hooks/useRouteErrorRedirect";
import apiClient from "../../lib/axios";
// Presentationalコンポーネントをインポート
import ProductRegisterPresentational from "./Presentational";

/**
 * 商品追加画面のContainerコンポーネント
 *
 * @description
 * 新規商品を追加する画面のビジネスロジックを担当します。
 * 主な役割:
 * 1. フォームから送信されたデータを使って新規商品を登録
 * 2. 登録成功後に商品一覧ページへ遷移
 * 3. ローディング・エラー状態の管理
 *
 * 商品編集(ProductEdit)との違い:
 * - 編集: 既存データを取得してから表示（GET → PUT）
 * - 追加: 空のフォームから開始（POST）
 *
 * @returns {JSX.Element} 商品追加のPresentationalコンポーネント
 *
 * @see https://ja.react.dev/learn/state-a-components-memory stateについて
 * @see https://ja.react.dev/learn/responding-to-events イベント処理について
 */
function ProductRegisterContainer() {
  const navigate = useNavigate();
  const { loading, error, errorObject, run } = useAsyncAction();

  const handleRegister = useCallback(
    async (productData) => {
      const result = await run(() =>
        apiClient.post("/products/add", productData),
      );

      if (result) {
        navigate("/products");
      }
    },
    [navigate, run],
  );

  const handleCancel = useCallback(() => {
    navigate("/products");
  }, [navigate]);

  useRouteErrorRedirect(errorObject);
  return (
    <ProductRegisterPresentational
      loading={loading}
      error={error}
      onRegister={handleRegister}
      onCancel={handleCancel}
    />
  );
}

export default ProductRegisterContainer;
