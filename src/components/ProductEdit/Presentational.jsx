// React Routerの Link コンポーネント

// Reactの組み込みフック
import { memo } from "react";
import { Link } from "react-router-dom";
import ProductForm from "../ProductForm/Presentational";

/**
 * 商品編集画面のPresentationalコンポーネント
 *
 * @description
 * 商品情報を編集するためのフォーム画面を表示します。
 * フォームの状態管理はこのコンポーネント内で行い、
 * 送信処理は親コンポーネントから受け取った関数を実行します。
 *
 * @param {Object} props - コンポーネントのプロパティ
 * @param {Object|null} props.product - 編集対象の商品データ
 * @param {boolean} props.loading - ローディング中かどうか
 * @param {string|null} props.error - エラーメッセージ
 * @param {Function} props.onUpdate - 更新ボタンが押された時の処理
 * @param {Function} props.onCancel - キャンセルボタンが押された時の処理
 *
 * @returns {JSX.Element} 商品編集フォームのUI
 *
 * @see https://ja.react.dev/learn/state-a-components-memory stateについて
 * @see https://ja.react.dev/learn/responding-to-events イベントへの応答
 */
function ProductEditPresentational({
  product,
  loading,
  error,
  onUpdate,
  onCancel,
}) {
  if (loading && !product) {
    return (
      <div className="page">
        <p>読み込み中...</p>
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="page">
        <p className="error">エラー: {error}</p>
        <Link to="/products" className="button-link">
          商品一覧に戻る
        </Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page">
        <p>商品が見つかりませんでした。</p>
        <Link to="/products" className="button-link">
          商品一覧に戻る
        </Link>
      </div>
    );
  }

  return (
    <ProductForm
      heading="商品編集"
      backLink={{ to: `/products/${product.id}`, label: "← 商品詳細に戻る" }}
      loading={loading}
      error={error}
      submitLabel="更新"
      submittingLabel="更新中..."
      initialValues={product}
      onSubmit={onUpdate}
      onCancel={onCancel}
    />
  );
}
export default memo(ProductEditPresentational);
