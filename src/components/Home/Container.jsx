// Presentational（表示）コンポーネントをインポート
// コンポーネントの分割について: Container/Presentationalパターンを使用しています
import HomePresentational from "./Presentational";

/**
 * ホーム画面のContainerコンポーネント
 *
 * @description
 * Container/Presentationalパターンにおける「Container」の役割を担います。
 * このパターンでは、ビジネスロジック（データ取得、状態管理など）と
 * 表示（UI）を分離して管理します。
 *
 * 現在のホーム画面はシンプルなため、特にロジックはありませんが、
 * 将来的にデータ取得や状態管理が必要になった場合、ここに追加します。
 *
 * @returns {JSX.Element} ホームのPresentationalコンポーネント
 *
 * @see https://ja.react.dev/learn#components コンポーネントについて
 * @see https://ja.react.dev/learn/your-first-component 初めてのコンポーネント
 *
 */
function HomeContainer() {
  // Presentationalコンポーネントをレンダー（表示）するだけのシンプルな構造
  // JSXについて: https://ja.react.dev/learn/writing-markup-with-jsx
  return <HomePresentational />;
}

// このコンポーネントを他のファイルから使えるようにエクスポート
// export defaultについて: JavaScriptのモジュールシステムの一部です
export default HomeContainer;
