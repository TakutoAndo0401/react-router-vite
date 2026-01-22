// Presentationalコンポーネントをインポート

// 商品一覧取得の責務を分離したカスタムフック
import useProducts from "../../hooks/useProducts";
import useRouteErrorRedirect from "../../hooks/useRouteErrorRedirect";
import ProductsPresentational from "./Presentational";

/**
 * 商品一覧画面のContainerコンポーネント
 *
 * @description
 * 商品一覧画面のビジネスロジックを担当するコンポーネントです。
 * 主な役割:
 * 1. APIから商品一覧データを取得
 * 2. ローディング・エラー状態の管理
 * 3. 取得したデータをPresentationalコンポーネントに渡す
 *
 * @returns {JSX.Element} 商品一覧のPresentationalコンポーネント
 *
 * @see https://ja.react.dev/learn/synchronizing-with-effects エフェクトについて
 * @see https://ja.react.dev/learn/state-a-components-memory stateについて
 */
function ProductsContainer() {
  // データ取得やエラー処理はカスタムフックに集約
  const { products, loading, error, errorObject } = useProducts();
  useRouteErrorRedirect(errorObject);
  return (
    <ProductsPresentational
      products={products}
      loading={loading}
      error={error}
    />
  );
}

export default ProductsContainer;
