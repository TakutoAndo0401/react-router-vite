// React Routerの Link コンポーネント

// Reactの組み込みフック
import { memo } from "react";
import { Link } from "react-router-dom";

/**
 * 商品一覧画面のPresentationalコンポーネント
 *
 * @description
 * 商品のリストを表示する画面です。
 * 各商品の基本情報（画像、名前、価格など）をカード形式で表示し、
 * 詳細ページへのリンクを提供します。
 *
 * @param {Object} props - コンポーネントのプロパティ
 * @param {Array} props.products - 商品データの配列
 * @param {boolean} props.loading - ローディング中かどうか
 * @param {string|null} props.error - エラーメッセージ
 *
 * @returns {JSX.Element} 商品一覧画面のUI
 *
 * @see https://ja.react.dev/learn/rendering-lists リストのレンダー
 * @see https://ja.react.dev/learn/conditional-rendering 条件付きレンダー
 * @see https://ja.react.dev/learn/passing-props-to-a-component propsについて
 */
function ProductsPresentational({ products, loading, error }) {
  return (
    <div className="page">
      <h1>商品管理</h1>

      {/* 三項演算子で条件付きレンダリング: 0やNaNなどfalsy値がDOMに出ないようにする */}
      {error ? <p className="error">エラー: {error}</p> : null}

      <div className="action-button-container">
        <Link to="/products/new" className="button-link">
          新規追加
        </Link>
      </div>

      {loading ? (
        <p>読み込み中...</p>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <div key={product.id} className="card product-card">
              {product.thumbnail ? (
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  className="product-thumbnail"
                />
              ) : null}
              <h3>{product.title}</h3>
              <p className="product-price">¥{product.price}</p>
              {product.description ? (
                <p className="product-description">{product.description}</p>
              ) : null}
              <div className="product-meta">
                {product.brand ? (
                  <span className="product-brand">
                    ブランド: {product.brand}
                  </span>
                ) : null}
                {product.category ? (
                  <span className="product-category">
                    カテゴリ: {product.category}
                  </span>
                ) : null}
                {product.rating ? (
                  <span className="product-rating">評価: {product.rating}</span>
                ) : null}
                {product.stock !== undefined ? (
                  <span className="product-stock">在庫: {product.stock}</span>
                ) : null}
              </div>
              <div className="product-actions">
                <Link
                  to={`/products/${product.id}`}
                  className="product-link product-link-full button-link"
                  style={{ flex: 1, width: "100%" }}
                >
                  詳細を見る
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export default memo(ProductsPresentational);
