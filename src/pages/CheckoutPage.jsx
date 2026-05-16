import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Banknote,
  Loader,
  Lock,
  MapPin,
  Phone,
  ShoppingBag,
  User,
} from "lucide-react";
import toast from "react-hot-toast";
import { useCartStore } from "../stores/useCartStore";
import { useUserStore } from "../stores/useUserStore";
import api from "../lib/axios";

const PROVINCES = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Gilgit-Baltistan",
  "Azad Jammu & Kashmir",
];

const LS_KEY = "commerce-shipping-address";

const emptyAddress = {
  fullName: "",
  phone: "",
  addressLine: "",
  city: "",
  province: "",
  zipCode: "",
  notes: "",
};

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { user } = useUserStore();
  const { cart, total, subtotal, coupon, isCouponApplied, clearCart } =
    useCartStore();

  const [shipping, setShipping] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return { ...emptyAddress, ...JSON.parse(raw) };
    } catch {
      /* ignore */
    }
    return { ...emptyAddress, fullName: user?.name || "" };
  });
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!cart.length) navigate("/cart", { replace: true });
  }, [cart.length, navigate]);

  const savings = useMemo(() => Math.max(0, subtotal - total), [subtotal, total]);

  const update = (key) => (e) =>
    setShipping((s) => ({ ...s, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (placing) return;

    const required = [
      "fullName",
      "phone",
      "addressLine",
      "city",
      "province",
      "zipCode",
    ];
    for (const field of required) {
      if (!shipping[field]?.trim()) {
        return toast.error("Please fill in all shipping fields");
      }
    }
    const phoneDigits = shipping.phone.replace(/[\s-]/g, "");
    if (!/^\+?\d{7,20}$/.test(phoneDigits)) {
      return toast.error("Please enter a valid phone number");
    }
    if (!/^[A-Za-z0-9-]{3,10}$/.test(shipping.zipCode.trim())) {
      return toast.error("Please enter a valid ZIP / postal code");
    }

    setPlacing(true);
    try {
      const { data } = await api.post("/payments/place-order", {
        products: cart,
        couponCode: isCouponApplied && coupon ? coupon.code : null,
        shippingAddress: shipping,
        paymentMethod,
      });

      try {
        localStorage.setItem(LS_KEY, JSON.stringify(shipping));
      } catch {
        /* ignore */
      }

      clearCart();
      const params = new URLSearchParams({
        order_id: data.orderId,
        total: String(data.totalAmount),
        method: data.paymentMethod || "cod",
        status: data.status || "pending",
      });
      if (data.newCoupon?.code) {
        params.set("coupon", data.newCoupon.code);
        params.set("discount", String(data.newCoupon.discountPercentage));
      }
      navigate(`/purchase-success?${params.toString()}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="min-h-screen text-white">
      <div className="container mx-auto px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-emerald-400 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to cart
        </Link>

        <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-emerald-400">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          Enter your shipping details and confirm your order.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8"
        >
          {/* Left: Shipping + Payment */}
          <div className="space-y-6 lg:col-span-2">
            {/* Shipping address card */}
            <section className="rounded-lg border border-gray-700 bg-gray-800 p-5 sm:p-6">
              <header className="mb-5 flex items-center gap-2.5">
                <MapPin className="h-5 w-5 text-emerald-400" />
                <h2 className="text-lg font-semibold text-white">
                  Shipping Address
                </h2>
              </header>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-300">
                    Full name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-3 h-5 w-5 text-gray-500" />
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      value={shipping.fullName}
                      onChange={update("fullName")}
                      className="block w-full rounded-md bg-gray-700 border border-gray-600 py-2.5 pl-11 pr-3 text-white placeholder-gray-400 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm"
                      placeholder="Ahmed Ali"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-300">
                    Phone number
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-3 h-5 w-5 text-gray-500" />
                    <input
                      type="tel"
                      required
                      autoComplete="tel"
                      value={shipping.phone}
                      onChange={update("phone")}
                      className="block w-full rounded-md bg-gray-700 border border-gray-600 py-2.5 pl-11 pr-3 text-white placeholder-gray-400 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm"
                      placeholder="+92 300 1234567"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-300">
                    Street address
                  </label>
                  <textarea
                    rows={2}
                    required
                    autoComplete="street-address"
                    value={shipping.addressLine}
                    onChange={update("addressLine")}
                    className="block w-full rounded-md bg-gray-700 border border-gray-600 py-2.5 px-3 text-white placeholder-gray-400 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm"
                    placeholder="House #, Street, Area / Locality"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-300">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="address-level2"
                    value={shipping.city}
                    onChange={update("city")}
                    className="block w-full rounded-md bg-gray-700 border border-gray-600 py-2.5 px-3 text-white placeholder-gray-400 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm"
                    placeholder="Lahore"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-300">
                    Province
                  </label>
                  <select
                    required
                    value={shipping.province}
                    onChange={update("province")}
                    className="block w-full rounded-md bg-gray-700 border border-gray-600 py-2.5 px-3 text-white focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm"
                  >
                    <option value="">Select a province</option>
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-300">
                    ZIP / Postal code
                  </label>
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    autoComplete="postal-code"
                    value={shipping.zipCode}
                    onChange={update("zipCode")}
                    className="block w-full rounded-md bg-gray-700 border border-gray-600 py-2.5 px-3 text-white placeholder-gray-400 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm"
                    placeholder="54000"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-300">
                    Order notes <span className="text-gray-500">(optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={shipping.notes}
                    onChange={update("notes")}
                    className="block w-full rounded-md bg-gray-700 border border-gray-600 py-2.5 px-3 text-white placeholder-gray-400 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm"
                    placeholder="Landmark, delivery instructions, preferred time..."
                  />
                </div>
              </div>
            </section>

            {/* Payment method card */}
            <section className="rounded-lg border border-gray-700 bg-gray-800 p-5 sm:p-6">
              <header className="mb-5 flex items-center gap-2.5">
                <Lock className="h-5 w-5 text-emerald-400" />
                <h2 className="text-lg font-semibold text-white">
                  Payment Method
                </h2>
              </header>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 transition-all duration-200 ${
                  paymentMethod === "cod"
                    ? "border-emerald-500 bg-emerald-500/10"
                    : "border-gray-600 hover:bg-gray-700"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 h-4 w-4 accent-emerald-500"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Banknote className="h-5 w-5 text-emerald-400" />
                    <span className="font-semibold text-white">
                      Cash on Delivery
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-400">
                    Pay the rider in cash when your order arrives. No card or
                    bank details required.
                  </p>
                </div>
              </label>
            </section>
          </div>

          {/* Right: Order summary + submit */}
          <aside className="lg:col-span-1">
            <section className="rounded-lg border border-gray-700 bg-gray-800 sticky top-20 p-5 sm:p-6">
              <header className="mb-5 flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-emerald-400" />
                <h2 className="text-xl font-bold text-white">
                  Order Summary
                </h2>
              </header>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Items ({cart.length})</span>
                  <span className="font-semibold text-white">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>

                {savings > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Savings</span>
                    <span className="font-semibold text-emerald-400">
                      -${savings.toFixed(2)}
                    </span>
                  </div>
                )}

                {coupon && isCouponApplied && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">
                      Coupon ({coupon.code})
                    </span>
                    <span className="font-semibold text-emerald-400">
                      -{coupon.discountPercentage}%
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-gray-600 pt-4 text-base font-bold">
                  <span className="text-white">Total</span>
                  <span className="text-emerald-400">
                    ${total.toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={placing}
                className="mt-6 w-full flex items-center justify-center rounded-lg bg-emerald-600 px-5 py-3 text-sm font-medium text-white hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-300 disabled:opacity-50"
              >
                {placing ? (
                  <>
                    <Loader className="mr-2 h-4 w-4 animate-spin" />
                    Placing order...
                  </>
                ) : (
                  <>
                    <Banknote className="mr-2 h-5 w-5" />
                    Place Order (COD)
                  </>
                )}
              </button>

              <p className="mt-3 text-center text-xs text-gray-500">
                By placing this order you agree to pay{" "}
                <span className="font-semibold text-emerald-400">
                  ${total.toFixed(2)}
                </span>{" "}
                in cash on delivery.
              </p>
            </section>
          </aside>
        </form>
      </div>
    </div>
  );
};

export default CheckoutPage;
