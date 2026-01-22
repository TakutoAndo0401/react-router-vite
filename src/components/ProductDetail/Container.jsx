// Reactの組み込みフック
import { useCallback } from "react";
// React Routerのフック
// useParams: URLのパラメータ（例: /products/123 の "123"）を取得
// useNavigate: プログラムで画面遷移を行うための関数を取得
import { useNavigate, useParams } from "react-router-dom";
import useAsyncAction from "../../hooks/useAsyncAction";
import useProduct from "../../hooks/useProduct";
import useRouteErrorRedirect from "../../hooks/useRouteErrorRedirect";
import apiClient from "../../lib/axios";
// Presentationalコンポーネント（表示部分）をインポート
import ProductDetailPresentational from "./Presentational";

/**
 * 商品詳細画面のContainerコンポーネント
 *
 * @description
 * このコンポーネントは商品詳細画面のロジック（ビジネスロジック）を担当します。
 * 主な役割:
 * 1. APIから商品データを取得する
 * 2. 商品の削除処理を実行する
 * 3. 編集画面への遷移を行う
 * 4. ローディング状態やエラー状態を管理する
 *
 * @returns {JSX.Element} 商品詳細のPresentationalコンポーネント
 *
 * @see https://ja.react.dev/learn/synchronizing-with-effects エフェクトを使って同期を行う
 * @see https://ja.react.dev/learn/state-a-components-memory state：コンポーネントのメモリ
 * @see https://ja.react.dev/learn/responding-to-events イベントへの応答
 */
function ProductDetailContainer() {
  // URLパラメータから商品IDを取得
  // 例: /products/123 の場合、id = "123" となります
  // https://ja.react.dev/learn/extracting-state-logic-into-a-reducer
  const { id } = useParams();

  // 画面遷移を行うための関数を取得
  const navigate = useNavigate();

  // 商品詳細の取得はカスタムフックに委譲
  const {
    product,
    loading: loadingProduct,
    error: loadError,
    errorObject: loadErrorObject,
  } = useProduct(id);

  // 削除などのアクション専用フック
  const {
    error: deleteError,
    errorObject: deleteErrorObject,
    run: runDelete,
  } = useAsyncAction();

  // 商品の削除処理
  // useCallback: 関数をメモ化して不要な再生成を防ぐ
  // https://ja.react.dev/reference/react/useCallback
  const handleDelete = useCallback(async () => {
    // confirm: ブラウザの確認ダイアログを表示
    // https://developer.mozilla.org/ja/docs/Web/API/Window/confirm
    if (!confirm("この商品を削除しますか？")) {
      return; // キャンセルされた場合は何もしない
    }

    const result = await runDelete(() => apiClient.delete(`/products/${id}`));

    // 成功時のみ一覧へ戻る
    if (result) {
      navigate("/products");
    }
  }, [id, navigate, runDelete]); // id または navigate が変更された時に関数を再生成

  useRouteErrorRedirect([deleteErrorObject, loadErrorObject]);

  // 編集画面への遷移処理
  const handleEdit = useCallback(() => {
    // 編集ページのURLに遷移
    navigate(`/products/${id}/edit`);
  }, [id, navigate]);

  // Presentationalコンポーネントに必要なデータと関数を渡す
  // これをprops（プロパティ）と呼びます
  // https://ja.react.dev/learn/passing-props-to-a-component
  return (
    <ProductDetailPresentational
      product={product}
      loading={loadingProduct}
      error={deleteError || loadError}
      onDelete={handleDelete}
      onEdit={handleEdit}
    />
  );
}

export default ProductDetailContainer;
