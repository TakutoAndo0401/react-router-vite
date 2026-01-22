// Reactの組み込みフック
import { useCallback } from "react";
// React Routerのフック
import { useNavigate, useParams } from "react-router-dom";
import useAsyncAction from "../../hooks/useAsyncAction";
import useProduct from "../../hooks/useProduct";
import useRouteErrorRedirect from "../../hooks/useRouteErrorRedirect";
import apiClient from "../../lib/axios";
// Presentationalコンポーネントをインポート
import ProductEditPresentational from "./Presentational";

/**
 * 商品編集画面のContainerコンポーネント
 *
 * @description
 * 商品編集画面のビジネスロジックを担当するコンポーネントです。
 * 主な役割:
 * 1. 編集対象の商品データをAPIから取得
 * 2. フォームから送信されたデータを使って商品を更新
 * 3. 更新成功後に商品詳細ページへ遷移
 * 4. ローディング・エラー状態の管理
 *
 * @returns {JSX.Element} 商品編集のPresentationalコンポーネント
 *
 * @see https://ja.react.dev/learn/synchronizing-with-effects エフェクトの使い方
 * @see https://ja.react.dev/learn/state-a-components-memory stateについて
 */
function ProductEditContainer() {
  const { id } = useParams();
  const navigate = useNavigate();

  // 商品取得はカスタムフックで実行
  const {
    product,
    loading: loadingProduct,
    error: loadError,
    errorObject: loadErrorObject,
  } = useProduct(id);

  // 更新処理の状態管理
  const {
    loading: updating,
    error: updateError,
    errorObject: updateErrorObject,
    run: runUpdate,
  } = useAsyncAction();

  const handleUpdate = useCallback(
    async (productData) => {
      const result = await runUpdate(() =>
        apiClient.put(`/products/${id}`, productData),
      );

      if (result) {
        navigate(`/products/${id}`);
      }
    },
    [id, navigate, runUpdate],
  );

  const handleCancel = useCallback(() => {
    navigate(`/products/${id}`);
  }, [id, navigate]);

  useRouteErrorRedirect([updateErrorObject, loadErrorObject]);
  return (
    <ProductEditPresentational
      product={product}
      loading={loadingProduct || updating}
      error={updateError || loadError}
      onUpdate={handleUpdate}
      onCancel={handleCancel}
    />
  );
}

export default ProductEditContainer;
