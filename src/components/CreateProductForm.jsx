import { useRef, useState } from "react";
import { Clock, Loader, PlusCircle, Upload, X, Video } from "lucide-react";
import { useProductStore } from "../stores/useProductStore";

const CATEGORIES = ["bags", "jackets", "glasses", "t-shirts", "shoes"];

const EMPTY = {
  name: "",
  description: "",
  price: "",
  category: "",
  stock: "1",
  image: "",
  gallery: [],
  video: "",
  saleTimer: "0",
};

const CreateProductForm = () => {
  const [form, setForm] = useState(EMPTY);
  const galleryInputRef = useRef(null);
  const { createProduct, loading } = useProductStore();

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
    if (!form.name || !form.price || !form.category) return;
    await createProduct({
      ...form,
      price: Number(form.price),
      stock: Number(form.stock) || 0,
      saleTimer: Number(form.saleTimer) || 0,
    });
    setForm(EMPTY);
  };

  return (
    <div className="card-surface mx-auto max-w-2xl p-4 sm:p-6">
      <h2 className="mb-6 text-xl font-semibold text-emerald-400 sm:text-2xl">
        Create new product
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-white">
              Product name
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
              placeholder="0 = out of stock, 1 = single piece"
            />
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
              <option value="">Select a category</option>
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
              Set how many hours the sale countdown should run. 0 = disabled.
              Timer repeats automatically so customers always see urgency.
            </p>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-white">
              Cover image
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                id="image"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleImageChange}
              />
              <label htmlFor="image" className="btn-ghost cursor-pointer">
                <Upload className="mr-2 h-4 w-4" />
                Upload cover
              </label>
              {form.image && (
                <img
                  src={form.image}
                  alt="cover preview"
                  className="h-12 w-12 rounded-md border border-gray-600 object-cover"
                />
              )}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-white">
              Additional gallery images{" "}
              <span className="text-gray-500">(optional, multi-select)</span>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={galleryInputRef}
                id="gallery"
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={handleGalleryChange}
              />
              <label htmlFor="gallery" className="btn-ghost cursor-pointer">
                <Upload className="mr-2 h-4 w-4" />
                Add gallery images
              </label>
              {form.gallery.length > 0 && (
                <span className="text-sm text-gray-500">
                  {form.gallery.length} selected
                </span>
              )}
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
                      aria-label="Remove image"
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
              Product video URL{" "}
              <span className="text-gray-500">(optional)</span>
            </label>
            <div className="relative">
              <Video className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-gray-500" />
              <input
                type="url"
                className="input-base pl-10"
                value={form.video}
                onChange={update("video")}
                placeholder="https://www.youtube.com/embed/... or https://.../video.mp4"
              />
            </div>
            <p className="mt-1 text-xs text-gray-500">
              YouTube embed URL (https://www.youtube.com/embed/VIDEO_ID) or a
              direct .mp4 link.
            </p>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? (
            <>
              <Loader className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <PlusCircle className="mr-2 h-4 w-4" />
              Create product
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default CreateProductForm;
