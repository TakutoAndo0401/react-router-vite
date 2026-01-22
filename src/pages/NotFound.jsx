import { Link } from "react-router-dom";

/**
 * 404 Not Found エラーページ
 * 存在しないルートにアクセスした場合に表示されます
 */
function NotFound() {
  return (
    <div className="page">
      <h1>404 - ページが見つかりません</h1>
      <p>
        お探しのページは存在しないか、移動または削除された可能性があります。
      </p>
      <div>
        <Link to="/">ホームに戻る</Link>
        {" | "}
        <Link to="/products">商品一覧を見る</Link>
      </div>
    </div>
  );
}

export default NotFound;
