import { useCallback, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

/**
 * 500 Internal Server Error エラーページ
 * サーバーエラーや予期しないエラーが発生した場合に表示されます
 */
function ServerError() {
  const location = useLocation();
  const error = location.state?.error;
  const navigate = useNavigate();

  // エラーメッセージを取得
  const errorMessage = useMemo(() => {
    if (error?.status === 500) {
      return "サーバーでエラーが発生しました。しばらくしてから再度お試しください。";
    }
    if (error?.message) {
      return error.message;
    }
    return "予期しないエラーが発生しました。";
  }, [error]);

  // リロード処理
  const handleReload = useCallback(() => {
    window.location.reload();
  }, []);

  // 戻る処理
  const handleGoBack = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  return (
    <div className="page">
      <div className="error">
        <h1>500 - サーバーエラーが発生しました</h1>
        <p>{errorMessage}</p>
        <div>
          <button type="button" onClick={handleReload}>
            ページを再読み込み
          </button>
          {" | "}
          <button type="button" onClick={handleGoBack}>
            前のページに戻る
          </button>
          {" | "}
          <Link to="/">ホームに戻る</Link>
        </div>
      </div>
    </div>
  );
}

export default ServerError;
