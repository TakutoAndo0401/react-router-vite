import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const EMPTY_FORM = {
  title: "",
  description: "",
  price: "",
  discountPercentage: "",
  rating: "",
  stock: "",
  brand: "",
  category: "",
};

// 初期値の欠損を安全に埋めるヘルパー
// フォーム状態の初期化と更新で共通利用します
const normalizeFormValues = (values = {}) => ({
  title: values.title || "",
  description: values.description || "",
  price: values.price || "",
  discountPercentage: values.discountPercentage || "",
  rating: values.rating || "",
  stock: values.stock || "",
  brand: values.brand || "",
  category: values.category || "",
});

function ProductForm({
  heading,
  backLink,
  loading,
  error,
  submitLabel,
  submittingLabel,
  initialValues = EMPTY_FORM,
  onSubmit,
  onCancel,
}) {
  // 初期値は関数形式で渡し、初回レンダー時のみ計算
  const [formData, setFormData] = useState(() =>
    normalizeFormValues(initialValues),
  );

  const [touched, setTouched] = useState({});

  useEffect(() => {
    // 編集画面などで初期値が変わった場合にフォームを同期
    setFormData(normalizeFormValues(initialValues));
    setTouched({});
  }, [initialValues]);

  const validateField = useCallback((field, value) => {
    switch (field) {
      case "title":
        if (!value.trim()) {
          return "商品名は必須です";
        }
        return "";

      case "price": {
        if (!value) {
          return "価格は必須です";
        }
        const price = parseFloat(value);
        if (Number.isNaN(price) || price <= 0) {
          return "価格は正の数値である必要があります";
        }
        return "";
      }

      case "discountPercentage": {
        if (value === "") return "";
        const discount = parseFloat(value);
        if (Number.isNaN(discount) || discount < 0 || discount > 100) {
          return "割引率は0から100の間である必要があります";
        }
        return "";
      }

      case "rating": {
        if (value === "") return "";
        const rating = parseFloat(value);
        if (Number.isNaN(rating) || rating < 0 || rating > 5) {
          return "評価は0から5の間である必要があります";
        }
        return "";
      }

      case "stock": {
        if (value === "") return "";
        const stock = parseInt(value, 10);
        if (Number.isNaN(stock) || stock < 0) {
          return "在庫数は0以上の整数である必要があります";
        }
        return "";
      }

      default:
        return "";
    }
  }, []);

  const errors = useMemo(() => {
    const newErrors = {};
    Object.keys(formData).forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors[field] = error;
      }
    });
    return newErrors;
  }, [formData, validateField]);

  const hasErrors = useMemo(
    () => Object.keys(errors).some((key) => errors[key]),
    [errors],
  );

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();

      const productData = {
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price),
        discountPercentage: parseFloat(formData.discountPercentage) || 0,
        rating: parseFloat(formData.rating) || 0,
        stock: parseInt(formData.stock, 10) || 0,
        brand: formData.brand,
        category: formData.category,
      };

      onSubmit(productData);
    },
    [formData, onSubmit],
  );

  // フィールドごとの更新処理を共通化
  const updateField = useCallback(
    (field) => (value) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const handleBlur = useCallback((field) => {
    // フォーカスアウト時に「触れた」フラグを立てる
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  return (
    <div className="page">
      {backLink ? (
        <div className="back-link-container">
          <Link to={backLink.to} className="button-link">
            {backLink.label}
          </Link>
        </div>
      ) : null}

      <h1>{heading}</h1>

      {error ? <p className="error">エラー: {error}</p> : null}

      <div className="card">
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="title">商品名 *</label>
            <input
              id="title"
              type="text"
              value={formData.title}
              onChange={(e) => updateField("title")(e.target.value)}
              onBlur={() => handleBlur("title")}
              className={touched.title && errors.title ? "error-input" : ""}
              required
            />
            {touched.title && errors.title ? (
              <span className="error-message">{errors.title}</span>
            ) : null}
          </div>

          <div className="form-group">
            <label htmlFor="description">説明</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => updateField("description")(e.target.value)}
              onBlur={() => handleBlur("description")}
              className={
                touched.description && errors.description ? "error-input" : ""
              }
            />
            {touched.description && errors.description ? (
              <span className="error-message">{errors.description}</span>
            ) : null}
          </div>

          <div className="form-group">
            <label htmlFor="price">価格 *</label>
            <input
              id="price"
              type="number"
              step="0.01"
              value={formData.price}
              onChange={(e) => updateField("price")(e.target.value)}
              onBlur={() => handleBlur("price")}
              className={touched.price && errors.price ? "error-input" : ""}
              required
            />
            {touched.price && errors.price ? (
              <span className="error-message">{errors.price}</span>
            ) : null}
          </div>

          <div className="form-group">
            <label htmlFor="discountPercentage">割引率 (%)</label>
            <input
              id="discountPercentage"
              type="number"
              step="0.01"
              value={formData.discountPercentage}
              onChange={(e) =>
                updateField("discountPercentage")(e.target.value)
              }
              onBlur={() => handleBlur("discountPercentage")}
              className={
                touched.discountPercentage && errors.discountPercentage
                  ? "error-input"
                  : ""
              }
            />
            {touched.discountPercentage && errors.discountPercentage ? (
              <span className="error-message">{errors.discountPercentage}</span>
            ) : null}
          </div>

          <div className="form-group">
            <label htmlFor="rating">評価</label>
            <input
              id="rating"
              type="number"
              step="0.1"
              min="0"
              max="5"
              value={formData.rating}
              onChange={(e) => updateField("rating")(e.target.value)}
              onBlur={() => handleBlur("rating")}
              className={touched.rating && errors.rating ? "error-input" : ""}
            />
            {touched.rating && errors.rating ? (
              <span className="error-message">{errors.rating}</span>
            ) : null}
          </div>

          <div className="form-group">
            <label htmlFor="stock">在庫数</label>
            <input
              id="stock"
              type="number"
              value={formData.stock}
              onChange={(e) => updateField("stock")(e.target.value)}
              onBlur={() => handleBlur("stock")}
              className={touched.stock && errors.stock ? "error-input" : ""}
            />
            {touched.stock && errors.stock ? (
              <span className="error-message">{errors.stock}</span>
            ) : null}
          </div>

          <div className="form-group">
            <label htmlFor="brand">ブランド</label>
            <input
              id="brand"
              type="text"
              value={formData.brand}
              onChange={(e) => updateField("brand")(e.target.value)}
              onBlur={() => handleBlur("brand")}
              className={touched.brand && errors.brand ? "error-input" : ""}
            />
            {touched.brand && errors.brand ? (
              <span className="error-message">{errors.brand}</span>
            ) : null}
          </div>

          <div className="form-group">
            <label htmlFor="category">カテゴリ</label>
            <input
              id="category"
              type="text"
              value={formData.category}
              onChange={(e) => updateField("category")(e.target.value)}
              onBlur={() => handleBlur("category")}
              className={
                touched.category && errors.category ? "error-input" : ""
              }
            />
            {touched.category && errors.category ? (
              <span className="error-message">{errors.category}</span>
            ) : null}
          </div>

          <div className="form-actions">
            <button type="submit" disabled={loading || hasErrors}>
              {loading ? submittingLabel : submitLabel}
            </button>
            <button type="button" onClick={onCancel} disabled={loading}>
              キャンセル
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default memo(ProductForm);
export { EMPTY_FORM };
