import { useEffect, useState } from "react";
import { FiX, FiUpload } from "react-icons/fi";
import api, { SERVER_URL } from "../../api/axios";

const MAX_IMAGES = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const getImageUrl = (path) => {
  if (!path) return "";

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `${SERVER_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
};

const ProductModal = ({
  product,
  categories,
  onClose,
  onSaved,
}) => {
  const isEdit = Boolean(product);

  const [form, setForm] = useState({
    name: product?.name ?? "",
    category:
      product?.category?._id ||
      product?.category ||
      "",
    productType: product?.productType || "main",
    description: product?.description ?? "",
    price: product?.price ?? "",
    stock: product?.stock ?? "",
    isFeatured: product?.isFeatured ?? false,
    isAvailable: product?.isAvailable ?? true,
  });

  const existingImages = product?.images || [];

  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Generate previews and release unused browser memory
  useEffect(() => {
    const urls = images.map((file) =>
      URL.createObjectURL(file)
    );

    setPreviews(urls);

    return () => {
      urls.forEach((url) =>
        URL.revokeObjectURL(url)
      );
    };
  }, [images]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files || []);

    // Allow selecting the same file again
    e.target.value = "";

    if (!files.length) return;

    setError("");

    if (files.length > MAX_IMAGES) {
      setError("Хамгийн ихдээ 3 зураг оруулна уу.");
      return;
    }

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(
          "Зөвхөн JPG, PNG, WEBP зураг оруулна уу."
        );
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(
          "Нэг зургийн хэмжээ 5 MB-аас хэтрэхгүй байх ёстой."
        );
        return;
      }
    }

    setImages(files);
  };

  const handleRemoveNewImage = (index) => {
    setImages((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  const handleCancelReplacement = () => {
    setImages([]);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setError("");

    try {
      setSaving(true);

      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      images.forEach((image) => {
        formData.append("images", image);
      });

      if (isEdit) {
        await api.put(
          `/products/${product._id}`,
          formData
        );
      } else {
        await api.post("/products", formData);
      }

      onSaved();
    } catch (error) {
      console.error("Failed to save product:", error);

      setError(
        error.response?.data?.message ||
          "Бүтээгдэхүүн хадгалахад алдаа гарлаа."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 px-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="text-2xl font-bold">
              {isEdit
                ? "Бүтээгдэхүүн засах"
                : "Бүтээгдэхүүн нэмэх"}
            </h2>

            <p className="text-sm text-slate-500">
              Бүтээгдэхүүний мэдээллийг бөглөнө үү
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-full p-2 hover:bg-slate-100 disabled:opacity-50"
          >
            <FiX size={22} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-6"
        >
          {/* Product name */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Бүтээгдэхүүний нэр
            </label>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-[#0b5a35]"
              placeholder="Жишээ: Strawberry Fresh Cream Cake"
            />
          </div>

          {/* Category and product type */}
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Ангилал
              </label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-[#0b5a35]"
              >
                <option value="">
                  Ангилал сонгох
                </option>

                {categories.map((category) => (
                  <option
                    key={category._id}
                    value={category._id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Бүтээгдэхүүний төрөл
              </label>

              <select
                name="productType"
                value={form.productType}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-[#0b5a35]"
              >
                <option value="main">
                  Үндсэн бүтээгдэхүүн
                </option>

                <option value="addon">
                  Нэмэлт бүтээгдэхүүн / Ундаа
                </option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Тайлбар
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              className="w-full resize-none rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-[#0b5a35]"
              placeholder="Бүтээгдэхүүний дэлгэрэнгүй мэдээлэл"
            />
          </div>

          {/* Price and stock */}
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Үнэ
              </label>

              <input
                name="price"
                type="number"
                min="0"
                value={form.price}
                onChange={handleChange}
                required
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-[#0b5a35]"
                placeholder="85000"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Үлдэгдэл
              </label>

              <input
                name="stock"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={handleChange}
                required
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-[#0b5a35]"
                placeholder="10"
              />
            </div>
          </div>

          {/* Product images */}
          <div className="space-y-4">
            <label className="block text-sm font-semibold">
              Бүтээгдэхүүний зураг
            </label>

            {/* Existing MongoDB images */}
            {isEdit && existingImages.length > 0 && (
              <div className="rounded-2xl border border-slate-200 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold">
                    Одоогийн зураг
                  </p>

                  <span className="text-xs text-slate-500">
                    {existingImages.length} зураг
                  </span>
                </div>

                <div className="flex flex-wrap gap-3">
                  {existingImages.map((image, index) => (
                    <img
                      key={`${image}-${index}`}
                      src={getImageUrl(image)}
                      alt={`${product.name} ${index + 1}`}
                      className={`h-24 w-24 rounded-2xl border border-slate-200 object-cover ${
                        images.length > 0
                          ? "opacity-50"
                          : ""
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-3 text-xs text-slate-500">
                  {images.length > 0
                    ? "Хадгалах үед одоогийн зургууд шинэ зургаар солигдоно."
                    : "Шинэ зураг сонгоогүй тохиолдолд одоогийн зургууд хэвээр хадгалагдана."}
                </p>
              </div>
            )}

            {/* Upload new images */}
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center hover:border-[#0b5a35] hover:bg-green-50">
              <FiUpload
                className="mb-3 text-[#0b5a35]"
                size={32}
              />

              <p className="font-semibold">
                {isEdit && existingImages.length > 0
                  ? "Зураг солих"
                  : "Зураг оруулах"}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                JPG, PNG, WEBP — хамгийн ихдээ 3 зураг
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Нэг зураг 5 MB хүртэл
              </p>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={saving}
                onChange={handleImages}
                className="hidden"
              />
            </label>

            {/* Newly selected images */}
            {previews.length > 0 && (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#0b5a35]">
                    Шинээр сонгосон зураг
                  </p>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleCancelReplacement}
                    className="text-xs font-semibold text-red-600 disabled:opacity-50"
                  >
                    Болих
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  {previews.map((preview, index) => (
                    <div
                      key={preview}
                      className="relative"
                    >
                      <img
                        src={preview}
                        alt={`Шинэ зураг ${index + 1}`}
                        className="h-24 w-24 rounded-2xl object-cover"
                      />

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          handleRemoveNewImage(index)
                        }
                        className="absolute -right-2 -top-2 rounded-full bg-red-600 p-1 text-white disabled:opacity-50"
                      >
                        <FiX size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                {isEdit && existingImages.length > 0 && (
                  <p className="mt-3 text-xs text-slate-600">
                    Хадгалах үед хуучин зургууд шинэ
                    зургаар бүрэн солигдоно.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Product status */}
          <div className="flex flex-wrap gap-8">
            <label className="flex items-center gap-3 text-sm font-medium">
              <input
                type="checkbox"
                name="isFeatured"
                checked={form.isFeatured}
                onChange={handleChange}
                className="h-4 w-4"
              />

              Онцлох бүтээгдэхүүн
            </label>

            <label className="flex items-center gap-3 text-sm font-medium">
              <input
                type="checkbox"
                name="isAvailable"
                checked={form.isAvailable}
                onChange={handleChange}
                className="h-4 w-4"
              />

              Идэвхтэй
            </label>
          </div>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold disabled:opacity-50"
            >
              Болих
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-2xl bg-[#0b5a35] px-5 py-3 text-sm font-semibold text-white hover:bg-[#09492b] disabled:opacity-60"
            >
              {saving
                ? "Хадгалж байна..."
                : "Хадгалах"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductModal;