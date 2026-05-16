import { useEffect, useMemo, useState } from "react";
import {
  Banknote,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Slash,
  User as UserIcon,
} from "lucide-react";
import { useOrderStore } from "../stores/useOrderStore";

const STATUS_FILTERS = [
  { id: "", label: "All", Icon: Package },
  { id: "pending", label: "Pending", Icon: Clock },
  { id: "paid", label: "Paid", Icon: CheckCircle2 },
  { id: "cancelled", label: "Cancelled", Icon: Slash },
];

const STATUS_BADGE = {
  pending: "bg-yellow-500/20 text-yellow-300",
  paid: "bg-emerald-500/20 text-emerald-300",
  cancelled: "bg-red-500/20 text-red-400",
};

const formatDate = (iso) =>
  new Date(iso).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const OrdersTab = () => {
  const { orders, summary, loading, fetchAllOrders, updateOrderStatus } =
    useOrderStore();
  const [filter, setFilter] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetchAllOrders(filter);
  }, [filter, fetchAllOrders]);

  const summaryCards = useMemo(
    () => [
      { label: "Total orders", value: summary.total, color: "text-brand-300" },
      {
        label: "Pending (COD)",
        value: summary.pending,
        color: "text-yellow-300",
      },
      { label: "Paid", value: summary.paid, color: "text-emerald-300" },
      {
        label: "Cancelled",
        value: summary.cancelled,
        color: "text-red-400",
      },
    ],
    [summary]
  );

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {summaryCards.map((c) => (
          <div key={c.label} className="card-surface p-3 text-center sm:p-4">
            <p className="text-xs uppercase tracking-wider text-ink-dim sm:text-sm">
              {c.label}
            </p>
            <p className={`mt-1 text-2xl font-bold sm:text-3xl ${c.color}`}>
              {c.value ?? 0}
            </p>
          </div>
        ))}
      </div>

      {/* Filter chips + refresh */}
      <div className="flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map(({ id, label, Icon }) => (
          <button
            key={id || "all"}
            type="button"
            onClick={() => setFilter(id)}
            className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
              filter === id
                ? "bg-brand-600 text-white"
                : "bg-surface-card text-ink-dim hover:bg-surface-hover"
            }`}
          >
            <Icon className="mr-1.5 h-4 w-4" />
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => fetchAllOrders(filter)}
          className="ml-auto inline-flex items-center rounded-md px-3 py-1.5 text-xs font-medium text-ink-dim hover:bg-surface-hover hover:text-ink sm:text-sm"
          title="Refresh"
        >
          <RefreshCw
            className={`mr-1.5 h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {/* Orders list */}
      {loading && !orders.length ? (
        <div className="card-surface p-10 text-center">
          <Loader className="mx-auto h-6 w-6 animate-spin text-brand-400" />
        </div>
      ) : !orders.length ? (
        <div className="card-surface p-10 text-center text-sm text-ink-dim">
          No orders {filter ? `with status "${filter}"` : "yet"}.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const expanded = expandedId === order._id;
            const orderNum = order.orderNumber
              ? `#${order.orderNumber}`
              : `#${order._id.slice(-6).toUpperCase()}`;
            return (
              <div key={order._id} className="card-surface overflow-hidden">
                {/* Header row */}
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : order._id)}
                  className="flex w-full items-start justify-between gap-3 p-4 text-left hover:bg-surface-hover"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-base font-bold text-brand-300 sm:text-lg">
                        {orderNum}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${
                          STATUS_BADGE[order.status] ||
                          "bg-surface-muted text-ink-dim"
                        }`}
                      >
                        {order.status}
                      </span>
                      <span className="inline-flex items-center rounded-full bg-surface-muted px-2 py-0.5 text-xs font-medium text-ink-dim">
                        <Banknote className="mr-1 h-3 w-3" />
                        {order.paymentMethod === "cod"
                          ? "Cash on Delivery"
                          : order.paymentMethod}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-dim sm:text-sm">
                      <span className="inline-flex items-center gap-1">
                        <UserIcon className="h-3.5 w-3.5" />
                        {order.user?.name || "—"}
                        {order.user?.email && (
                          <span className="hidden sm:inline">
                            ({order.user.email})
                          </span>
                        )}
                      </span>
                      <span>{formatDate(order.createdAt)}</span>
                      <span className="font-semibold text-brand-300">
                        ${order.totalAmount.toFixed(2)}
                      </span>
                      <span>
                        {order.products?.length || 0}{" "}
                        {order.products?.length === 1 ? "item" : "items"}
                      </span>
                    </div>
                  </div>
                  {expanded ? (
                    <ChevronUp className="h-5 w-5 flex-shrink-0 text-ink-dim" />
                  ) : (
                    <ChevronDown className="h-5 w-5 flex-shrink-0 text-ink-dim" />
                  )}
                </button>

                {/* Expanded details */}
                {expanded && (
                  <div className="border-t border-surface-border bg-surface-muted/30 p-4">
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      {/* Shipping address */}
                      <div>
                        <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink">
                          <MapPin className="h-4 w-4 text-brand-400" />
                          Shipping address
                        </h4>
                        <div className="rounded-md bg-surface-card p-3 text-sm">
                          <p className="font-semibold text-ink">
                            {order.shippingAddress?.fullName}
                          </p>
                          <p className="mt-1 inline-flex items-center gap-1 text-ink-dim">
                            <Phone className="h-3.5 w-3.5" />
                            <a
                              href={`tel:${order.shippingAddress?.phone}`}
                              className="hover:text-brand-300"
                            >
                              {order.shippingAddress?.phone}
                            </a>
                          </p>
                          <p className="mt-2 text-ink-dim">
                            {order.shippingAddress?.addressLine}
                          </p>
                          <p className="text-ink-dim">
                            {order.shippingAddress?.city},{" "}
                            {order.shippingAddress?.province}{" "}
                            {order.shippingAddress?.zipCode}
                          </p>
                          {order.shippingAddress?.notes && (
                            <p className="mt-2 rounded bg-yellow-500/10 p-2 text-xs italic text-yellow-200">
                              Note: {order.shippingAddress.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Items */}
                      <div>
                        <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink">
                          <Package className="h-4 w-4 text-brand-400" />
                          Items ({order.products?.length})
                        </h4>
                        <div className="space-y-2">
                          {order.products?.map((item, i) => (
                            <div
                              key={i}
                              className="flex items-center gap-3 rounded-md bg-surface-card p-2 text-sm"
                            >
                              {item.product?.image && (
                                <img
                                  src={item.product.image}
                                  alt={item.product?.name}
                                  className="h-10 w-10 rounded object-cover"
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-medium text-ink">
                                  {item.product?.name || "(deleted product)"}
                                </p>
                                <p className="text-xs text-ink-dim">
                                  ${item.price.toFixed(2)} × {item.quantity}
                                </p>
                              </div>
                              <p className="font-semibold text-brand-300">
                                ${(item.price * item.quantity).toFixed(2)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Status actions */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-surface-border pt-4">
                      <span className="text-sm font-medium text-ink-dim">
                        Update status:
                      </span>
                      {order.status !== "paid" && (
                        <button
                          type="button"
                          onClick={() =>
                            updateOrderStatus(order._id, "paid")
                          }
                          className="inline-flex items-center rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
                        >
                          <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                          Mark as paid
                        </button>
                      )}
                      {order.status !== "pending" && (
                        <button
                          type="button"
                          onClick={() =>
                            updateOrderStatus(order._id, "pending")
                          }
                          className="inline-flex items-center rounded-md bg-yellow-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-yellow-500"
                        >
                          <Clock className="mr-1 h-3.5 w-3.5" />
                          Mark as pending
                        </button>
                      )}
                      {order.status !== "cancelled" && (
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(
                                "Cancel this order? This won't restore stock automatically."
                              )
                            ) {
                              updateOrderStatus(order._id, "cancelled");
                            }
                          }}
                          className="inline-flex items-center rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-500"
                        >
                          <Slash className="mr-1 h-3.5 w-3.5" />
                          Cancel order
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrdersTab;
