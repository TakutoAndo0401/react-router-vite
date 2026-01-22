// Reactの組み込みフック「memo」をインポート
// memoはパフォーマンス最適化のために使用します
import { memo } from "react";

/**
 * ホーム画面のPresentationalコンポーネント
 *
 * @description
 * Container/Presentationalパターンにおける「Presentational」の役割を担います。
 * このコンポーネントは表示（UI）のみに専念し、ロジックは持ちません。
 *
 * 画面に「ホーム」という見出しを表示するシンプルな画面です。
 *
 * @returns {JSX.Element} ホーム画面のUI
 *
 * @see https://ja.react.dev/learn/writing-markup-with-jsx JSXの書き方
 * @see https://ja.react.dev/reference/react/memo memoによる最適化
 * @see https://developer.mozilla.org/ja/docs/Web/HTML/Element/div div要素について
 * @see https://developer.mozilla.org/ja/docs/Web/HTML/Element/Heading_Elements h1要素について
 */
function HomePresentational() {
  return (
    // div要素: コンテンツをグループ化するためのコンテナ要素
    // https://developer.mozilla.org/ja/docs/Web/HTML/Element/div
    // className: ReactではHTMLの「class」属性を「className」と書きます
    <div className="page">
      {/* h1要素: ページの最も重要な見出しを表す要素 */}
      {/* https://developer.mozilla.org/ja/docs/Web/HTML/Element/Heading_Elements */}
      <h1>ホーム</h1>
    </div>
  );
}

// memo: propsが変更されない限り、再レンダリングをスキップする最適化関数
// パフォーマンスを向上させるために使用します
// https://ja.react.dev/reference/react/memo
export default memo(HomePresentational);
