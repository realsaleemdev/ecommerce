import { useEffect, useRef, useState } from "react";
import { Clock, Loader, Save, Upload, Video, X } from "lucide-react";
import { useProductStore } from "../stores/useProductStore";

const CATEGORIES = ["bags", "jackets", "glasses", "t-shirts", "shoes"];

/**
 * Modal for editing an existing product. Pre-populates from `product` and
 * dispatches a PUT /products/:id with only the fields that changed (or the
 * full payload — backend handles partial updates).
 */
const EditProductModal = ({ product, onClose }) => {
  const { updateProduct } = useProductStore();
  const galleryInputRef = useRef(null);

  const [form, setForm] = useState(() => ({
    name: product.name || "",
    description: product.description || "",
    price: String(product.price ?? ""),
    category: product.category || "",
    stock: String(product.stock ?? 0),
    image: product.image || "",
    gallery: Array.isArray(product.gallery) ? [...product.gallery] : [],
    video: product.video || "",
    saleTimer: String(product.saleTimer ?? 0),
  }));
  const [saving, setSaving] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm((p) => ({ ...p, image: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        setForm((p) => ({ ...p, gallery: [...p.gallery, reader.result] }));
      reader.readAsDataURL(file);
    });
    if (galleryInputRef.current) galleryInputRef.current.value = "";
  };

  const removeGalleryItem = (idx) =>
    setForm((p) => ({
      ...p,
      gallery: p.gallery.filter((_, i) => i !== idx),
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await updateProduct(product._id, {
        name: form.name.trim(),
        description: form.description,
        price: Number(form.price),
        category: form.category,
        stock: Number(form.stock) || 0,
        image: form.image,
        gallery: form.gallery,
        video: form.video.trim(),
        saleTimer: Number(form.saleTimer) || 0,
      });
      onClose();
    } catch {
      /* toast handled in store */
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="card-surface relative max-h-[90vh] w-full max-w-2xl overflow-y-auto p-4 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-emerald-400 sm:text-xl">
            Edit product
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-gray-400 hover:bg-gray-700 hover:text-white"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-white">
                Name
              </label>
              <input
                type="text"
                className="input-base"
                value={form.name}
                onChange={update("name")}
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-white">
                Description
              </label>
              <textarea
                rows="3"
                className="input-base"
                value={form.description}
                onChange={update("description")}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-white">
                Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-base"
                value={form.price}
                onChange={update("price")}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-white">
                Stock (qty)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                className="input-base"
                value={form.stock}
                onChange={update("stock")}
              />
              <p className="mt-1 text-xs text-gray-500">
                {Number(form.stock) === 0
                  ? "Out of stock"
                  : Number(form.stock) === 1
                  ? "Single piece (last one)"
                  : `${form.stock} units available`}
              </p>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-white">
                Category
              </label>
              <select
                className="input-base"
                value={form.category}
                onChange={update("category")}
                required
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Sale Timer */}
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-white">
                <Clock className="inline h-4 w-4 mr-1 text-orange-400" />
                Sale countdown timer (hours)
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                className="input-base"
                value={form.saleTimer}
                onChange={update("saleTimer")}
                placeholder="0 = no timer"
              />
              <p className="mt-1 text-xs text-gray-500">
                Set to 0 to disable. Timer repeats automatically.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-white">
                Cover image
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  id="edit-image"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleImageChange}
                />
                <label
                  htmlFor="edit-image"
                  className="btn-ghost cursor-pointer"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Replace cover
                </label>
                {form.image && (
                  <img
                    src={form.image}
                    alt="cover"
                    className="h-12 w-12 rounded-md border border-gray-600 object-cover"
                  />
                )}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-white">
                Gallery images
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={galleryInputRef}
                  id="edit-gallery"
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={handleGalleryChange}
                />
                <label
                  htmlFor="edit-gallery"
                  className="btn-ghost cursor-pointer"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Add images
                </label>
                <span className="text-sm text-gray-500">
                  {form.gallery.length} total
                </span>
              </div>
              {form.gallery.length > 0 && (
                <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {form.gallery.map((src, i) => (
                    <div key={i} className="relative">
                      <img
                        src={src}
                        alt={`gallery ${i + 1}`}
                        className="h-16 w-full rounded-md border border-gray-600 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeGalleryItem(i)}
                        className="absolute -right-1 -top-1 rounded-full bg-red-500 p-0.5 text-white shadow"
                        aria-label="Remove"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-white">
                Product video URL
              </label>
              <div className="relative">
                <Video className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-gray-500" />
                <input
                  type="url"
                  className="input-base pl-10"
                  value={form.video}
                  onChange={update("video")}
                  placeholder="YouTube embed URL or .mp4"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost order-2 w-full sm:order-1 sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary order-1 w-full sm:order-2 sm:w-auto"
            >
              {saving ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProductModal;
