// React Routerの Link コンポーネント: ページ遷移を行うリンク

// memo: コンポーネントの再レンダリングを最適化するフック
import { memo } from "react";
import { Link } from "react-router-dom";

/**
 * 商品詳細画面のPresentationalコンポーネント
 *
 * @description
 * 商品の詳細情報を表示する画面です。
 * ローディング中、エラー時、データ取得成功時で異なる表示を行います。
 *
 * @param {Object} props - コンポーネントのプロパティ
 * @param {Object|null} props.product - 商品データ（取得前はnull）
 * @param {boolean} props.loading - ローディング中かどうか
 * @param {string|null} props.error - エラーメッセージ（エラーがなければnull）
 * @param {Function} props.onDelete - 削除ボタンが押された時の処理
 * @param {Function} props.onEdit - 編集ボタンが押された時の処理
 *
 * @returns {JSX.Element} 商品詳細画面のUI
 *
 * @see https://ja.react.dev/learn/passing-props-to-a-component propsの渡し方
 * @see https://ja.react.dev/learn/conditional-rendering 条件付きレンダー
 * @see https://ja.react.dev/learn/rendering-lists リストのレンダー
 */
function ProductDetailPresentational({
  product,
  loading,
  error,
  onDelete,
  onEdit,
}) {
  if (loading) {
    return (
      <div className="page">
        <p>読み込み中...</p>
      </div>
    );
  }

  if (error) {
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
    <div className="page">
      <div className="back-link-container">
        <Link to="/products" className="button-link">
          ← 商品一覧に戻る
        </Link>
      </div>

      <h1>商品詳細</h1>

      {error ? <p className="error">エラー: {error}</p> : null}

      <div className="card product-detail">
        {product.images && product.images.length > 0 ? (
          <div className="product-images">
            {product.images.slice(0, 3).map((image) => (
              <img
                key={image}
                src={image}
                alt={`${product.title} - ${image}`}
                className="product-image"
              />
            ))}
          </div>
        ) : null}
        {product.thumbnail ? (
          <img
            src={product.thumbnail}
            alt={product.title}
            className="product-thumbnail-large"
          />
        ) : null}
        <h2>{product.title}</h2>
        <p className="product-price-large">¥{product.price}</p>
        {product.description ? (
          <p className="product-description-full">{product.description}</p>
        ) : null}
        <div className="product-detail-meta">
          {product.brand ? (
            <div className="product-meta-item">
              <strong>ブランド:</strong> {product.brand}
            </div>
          ) : null}
          {product.category ? (
            <div className="product-meta-item">
              <strong>カテゴリ:</strong> {product.category}
            </div>
          ) : null}
          {product.rating ? (
            <div className="product-meta-item">
              <strong>評価:</strong> {product.rating} / 5.0
            </div>
          ) : null}
          {product.stock !== undefined ? (
            <div className="product-meta-item">
              <strong>在庫数:</strong> {product.stock}
            </div>
          ) : null}
          {product.discountPercentage ? (
            <div className="product-meta-item">
              <strong>割引率:</strong> {product.discountPercentage}%
            </div>
          ) : null}
        </div>
        <div className="product-detail-actions">
          <button type="button" onClick={onEdit}>
            編集
          </button>
          <button type="button" onClick={onDelete} className="delete-button">
            削除
          </button>
        </div>
      </div>
    </div>
  );
}
export default memo(ProductDetailPresentational);
