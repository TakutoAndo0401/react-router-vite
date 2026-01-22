import { lazy, Suspense } from "react";
import { Link, Route, Routes } from "react-router-dom";

const Home = lazy(() => import("./pages/Home"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const ProductEdit = lazy(() => import("./pages/ProductEdit"));
const ProductRegister = lazy(() => import("./pages/ProductRegister"));
const Products = lazy(() => import("./pages/Products"));
const ServerError = lazy(() => import("./pages/ServerError"));
import "./App.css";

function App() {
  return (
    <div className="app">
      <nav className="nav">
        <Link to="/" className="nav-link">
          ホーム
        </Link>
        <Link to="/products" className="nav-link">
          商品管理
        </Link>
      </nav>
      <main className="main">
        <Suspense fallback={<p>読み込み中...</p>}>
          <Routes>
            <Route path="/" element={<Home />} errorElement={<ServerError />} />
            <Route
              path="/products"
              element={<Products />}
              errorElement={<ServerError />}
            />
            <Route
              path="/products/new"
              element={<ProductRegister />}
              errorElement={<ServerError />}
            />
            <Route
              path="/products/:id/edit"
              element={<ProductEdit />}
              errorElement={<ServerError />}
            />
            <Route
              path="/products/:id"
              element={<ProductDetail />}
              errorElement={<ServerError />}
            />
            <Route path="/500" element={<ServerError />} />
            {/* 存在しないルートにアクセスした場合の404エラー */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}

export default App;
