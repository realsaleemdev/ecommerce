import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Banknote,
  CheckCircle,
  Clock,
  Gift,
  HandHeart,
} from "lucide-react";

const PurchaseSuccessPage = () => {
  const [params] = useSearchParams();
  const orderId = params.get("order_id");
  const total = params.get("total");
  const couponCode = params.get("coupon");
  const discount = params.get("discount");
  const method = params.get("method") || "cod";
  const status = params.get("status") || "pending";

  const shortOrderId = useMemo(() => {
    if (!orderId) return "—";
    return `#${orderId.slice(-8).toUpperCase()}`;
  }, [orderId]);

  if (!orderId) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center px-4">
        <div className="rounded-lg bg-gray-800 w-full max-w-md p-6 text-center">
          <h1 className="text-xl font-bold text-white">No order found</h1>
          <p className="mt-2 text-gray-400">
            Looks like you reached this page by mistake.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 transition-colors"
          >
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-8">
      <div className="rounded-lg bg-gray-800 shadow-xl w-full max-w-md p-6 text-center sm:p-8">
        <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center">
          <CheckCircle className="h-10 w-10 text-emerald-400" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-white sm:text-2xl">
          Order Placed Successfully!
        </h1>
        <p className="mt-2 text-sm text-gray-400">
          Thank you for your order. We're processing it now.
        </p>

        <div className="mt-6 space-y-2 rounded-lg bg-gray-700 p-4 text-sm">
          <div className="flex items-center justify-between text-gray-400">
            <span>Order Number</span>
            <span className="font-semibold text-emerald-400">
              {shortOrderId}
            </span>
          </div>
          {total && (
            <div className="flex items-center justify-between text-gray-400">
              <span>{method === "cod" ? "Amount to pay" : "Total Paid"}</span>
              <span className="font-semibold text-emerald-400">
                ${total}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between text-gray-400">
            <span>Payment method</span>
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
              <Banknote className="h-4 w-4" />
              {method === "cod" ? "Cash on Delivery" : method}
            </span>
          </div>
          <div className="flex items-center justify-between text-gray-400">
            <span>Payment status</span>
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-400 capitalize">
              {status === "paid" ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <Clock className="h-4 w-4" />
              )}
              {status === "pending" ? "Pending (pay on delivery)" : status}
            </span>
          </div>
          <div className="flex items-center justify-between text-gray-400">
            <span>Estimated delivery</span>
            <span className="font-semibold text-emerald-400">3-5 days</span>
          </div>
        </div>

        {couponCode && (
          <div className="mt-4 flex items-start gap-3 rounded-lg bg-gray-700 p-3 text-left">
            <Gift className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-400" />
            <div className="text-sm">
              <p className="font-semibold text-emerald-400">
                You earned a {discount}% off coupon!
              </p>
              <p className="mt-0.5 text-gray-400">
                Use code{" "}
                <span className="font-mono font-bold text-emerald-400">
                  {couponCode}
                </span>{" "}
                on your next order.
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 space-y-3">
          <Link
            to="/"
            className="flex w-full items-center justify-center rounded-md bg-emerald-600 px-4 py-2.5 text-white hover:bg-emerald-700 transition-colors"
          >
            <HandHeart className="mr-2 h-5 w-5" /> Thanks for your order!
          </Link>
          <Link
            to="/"
            className="flex w-full items-center justify-center rounded-md border border-gray-600 px-4 py-2.5 text-gray-300 hover:bg-gray-700 transition-colors"
          >
            Continue Shopping
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PurchaseSuccessPage;
