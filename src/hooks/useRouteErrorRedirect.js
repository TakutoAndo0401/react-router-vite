import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  getErrorMessage,
  shouldBubbleToRouteError,
} from "../lib/apiErrorUtils";

/**
 * API通信エラーが発生した際に、エラーページへ自動遷移するカスタムフック
 *
 * ネットワークエラーやサーバーエラーなど、ユーザーが対処できない重大なエラーが発生したとき、
 * 自動的にエラーページ（デフォルトは /500）へ遷移させます。
 *
 * @example
 * // 基本的な使い方
 * const { error } = useProducts();
 * useRouteErrorRedirect(error);
 *
 * @example
 * // 複数のエラーを監視
 * const { error: error1 } = useProducts();
 * const { error: error2 } = useProduct(id);
 * useRouteErrorRedirect([error1, error2]);
 *
 * @param {unknown | unknown[] | null | undefined} errors - 監視するエラーオブジェクト（単体または配列）
 * @param {Object} [options] - 遷移の設定オプション
 * @param {string} [options.to="/500"] - 遷移先のパス
 * @param {boolean} [options.replace=true] - ブラウザ履歴をreplaceするか（trueの場合、戻るボタンで前のページに戻れない）
 */
function useRouteErrorRedirect(errors, { to = "/500", replace = true } = {}) {
  const navigate = useNavigate();

  // エラー配列から最初の有効なエラーを取得
  // 複数のエラーがある場合でも、1つのエラーだけを処理する
  const routeError = useMemo(() => {
    const errorList = Array.isArray(errors) ? errors : [errors];
    return errorList.find(Boolean) ?? null;
  }, [errors]);

  // エラーが変化したときに、必要であればエラーページへ遷移
  useEffect(() => {
    if (!routeError) {
      return;
    }

    // 重大なエラーかどうかを判定（ネットワークエラーや500番台など）
    if (shouldBubbleToRouteError(routeError)) {
      const status = routeError?.response?.status ?? null;

      // エラー情報をstateで渡しながらエラーページへ遷移
      navigate(to, {
        replace,
        state: {
          error: {
            message: getErrorMessage(routeError),
            status,
          },
        },
      });
    }
  }, [navigate, to, replace, routeError]);
}

export default useRouteErrorRedirect;
