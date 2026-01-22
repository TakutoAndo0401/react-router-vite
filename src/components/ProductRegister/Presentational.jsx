// Reactの組み込みフック
import { memo } from "react";
import ProductForm, { EMPTY_FORM } from "../ProductForm/Presentational";

/**
 * 商品追加画面のPresentationalコンポーネント
 *
 * @description
 * 新規商品を追加するためのフォーム画面を表示します。
 * 商品編集(ProductEdit)と似ていますが、初期値が空の状態からスタートします。
 *
 * @param {Object} props - コンポーネントのプロパティ
 * @param {boolean} props.loading - 処理中かどうか
 * @param {string|null} props.error - エラーメッセージ
 * @param {Function} props.onRegister - 追加ボタンが押された時の処理
 * @param {Function} props.onCancel - キャンセルボタンが押された時の処理
 *
 * @returns {JSX.Element} 商品追加フォームのUI
 *
 * @see https://ja.react.dev/learn/state-a-components-memory stateについて
 * @see https://ja.react.dev/learn/responding-to-events イベント処理
 */
function ProductRegisterPresentational({
  loading,
  error,
  onRegister,
  onCancel,
}) {
  return (
    <ProductForm
      heading="商品追加"
      backLink={{ to: "/products", label: "← 商品一覧に戻る" }}
      loading={loading}
      error={error}
      submitLabel="追加"
      submittingLabel="追加中..."
      initialValues={EMPTY_FORM}
      onSubmit={onRegister}
      onCancel={onCancel}
    />
  );
}

export default memo(ProductRegisterPresentational);
