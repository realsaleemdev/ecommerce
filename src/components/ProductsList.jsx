import { useState } from "react";
import { Clock, Pencil, Star, Trash } from "lucide-react";
import { useProductStore } from "../stores/useProductStore";
import EditProductModal from "./EditProductModal";

/**
 * Renders a small badge for the product's stock status.
 */
const StockBadge = ({ stock }) => {
  if (stock === 0) {
    return (
      <span className="inline-flex items-center rounded-full bg-red-500/20 px-2 py-0.5 text-xs font-medium text-red-400">
        Out of stock
      </span>
    );
  }
  if (stock === 1) {
    return (
      <span className="inline-flex items-center rounded-full bg-yellow-500/20 px-2 py-0.5 text-xs font-medium text-yellow-300">
        Last one
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-medium text-emerald-300">
      {stock} in stock
    </span>
  );
};

const SaleTimerBadge = ({ hours }) => {
  if (!hours || hours <= 0) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/20 px-2 py-0.5 text-xs font-medium text-orange-400">
      <Clock className="h-3 w-3" />
      {hours}h sale
    </span>
  );
};

const ProductsList = () => {
  const { products, deleteProduct, toggleFeaturedProduct } = useProductStore();
  const [editing, setEditing] = useState(null);

  const handleDelete = (product) => {
    if (window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      deleteProduct(product._id);
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      {/* Mobile card list (< md) */}
      <div className="space-y-3 md:hidden">
        {products?.map((product) => (
          <div key={product._id} className="card-surface p-4">
            <div className="flex items-start gap-3">
              <img
                src={product.image}
                alt={product.name}
                className="h-14 w-14 flex-shrink-0 rounded-md object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold text-white">
                  {product.name}
                </p>
                <p className="mt-0.5 text-sm text-gray-400">
                  ${product.price.toFixed(2)} · {product.category}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  <StockBadge stock={product.stock ?? 0} />
                  <SaleTimerBadge hours={product.saleTimer} />
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                aria-label="Toggle featured"
                onClick={() => toggleFeaturedProduct(product._id)}
                className={`rounded-full p-2 transition ${
                  product.isFeatured
                    ? "bg-emerald-700 text-yellow-300"
                    : "bg-gray-700 text-gray-400 hover:bg-gray-600"
                }`}
              >
                <Star className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Edit product"
                onClick={() => setEditing(product)}
                className="rounded-full bg-gray-700 p-2 text-emerald-400 hover:bg-gray-600"
              >
                <Pencil className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Delete product"
                onClick={() => handleDelete(product)}
                className="rounded-full bg-gray-700 p-2 text-red-400 hover:bg-gray-600"
              >
                <Trash className="h-5 w-5" />
              </button>
            </div>
          </div>
        ))}
        {!products?.length && (
          <div className="card-surface px-4 py-8 text-center text-sm text-gray-500">
            No products yet.
          </div>
        )}
      </div>

      {/* Desktop table (>= md) */}
      <div className="card-surface hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-700/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Sale Timer
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Featured
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {products?.map((product) => (
                <tr key={product._id} className="hover:bg-gray-700/30">
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                      <div className="text-sm font-medium text-white">
                        {product.name}
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-400">
                    ${product.price.toFixed(2)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-400">
                    {product.category}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    <StockBadge stock={product.stock ?? 0} />
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    {product.saleTimer > 0 ? (
                      <span className="inline-flex items-center gap-1 text-orange-400">
                        <Clock className="h-3.5 w-3.5" />
                        {product.saleTimer}h
                      </span>
                    ) : (
                      <span className="text-gray-600">—</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    <button
                      type="button"
                      onClick={() => toggleFeaturedProduct(product._id)}
                      className={`rounded-full p-1 transition ${
                        product.isFeatured
                          ? "bg-emerald-700 text-yellow-300"
                          : "bg-gray-700 text-gray-400 hover:bg-gray-600"
                      }`}
                    >
                      <Star className="h-5 w-5" />
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setEditing(product)}
                        className="text-emerald-400 hover:text-emerald-300"
                        title="Edit"
                      >
                        <Pencil className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        className="text-red-400 hover:text-red-300"
                        title="Delete"
                      >
                        <Trash className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!products?.length && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-8 text-center text-sm text-gray-500"
                  >
                    No products yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <EditProductModal product={editing} onClose={() => setEditing(null)} />
      )}
    </div>
  );
};

export default ProductsList;
