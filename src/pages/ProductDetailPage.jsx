import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  CreditCard,
  Loader,
  ShoppingCart,
  XCircle,
  Zap,
} from "lucide-react";
import toast from "react-hot-toast";
import { useCartStore } from "../stores/useCartStore";
import { useUserStore } from "../stores/useUserStore";
import ReviewsSection from "../components/ReviewsSection";
import CountdownTimer from "../components/CountdownTimer";
import SocialProofPopup from "../components/SocialProofPopup";
import api from "../lib/axios";

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCartStore();
  const { user } = useUserStore();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
      } catch (error) {
        toast.error("Product not found");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  const handleAddToCart = () => {
    if (!user) {
      toast.error("Please login to add to cart", { id: "login" });
      return;
    }
    for (let i = 0; i < qty; i++) {
      addToCart(product);
    }
  };

  const handleBuyNow = () => {
    if (!user) {
      toast.error("Please login to buy", { id: "login" });
      return;
    }
    for (let i = 0; i < qty; i++) {
      addToCart(product);
    }
    navigate("/checkout");
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader className="animate-spin h-10 w-10 text-emerald-500" />
      </div>
    );
  }

  if (!product) return null;

  const stock = product.stock ?? 0;
  const isOutOfStock = stock === 0;
  const saleTimer = product.saleTimer || 0;

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-emerald-400 hover:text-emerald-300 mb-6 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back
        </button>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Product Image */}
          <div className="rounded-lg overflow-hidden bg-gray-800">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Product Info */}
          <div className="space-y-5">
            <h1 className="text-3xl font-bold text-white">{product.name}</h1>

            <p className="text-4xl font-bold text-emerald-400">
              ${product.price}
            </p>

            <p className="text-gray-300 leading-relaxed">
              {product.description}
            </p>

            {/* Stock Status */}
            <div className="flex items-center gap-2">
              {isOutOfStock ? (
                <>
                  <XCircle className="h-5 w-5 text-red-500" />
                  <span className="text-red-400 font-medium">Out of Stock</span>
                </>
              ) : (
                <>
                  <CheckCircle className="h-5 w-5 text-emerald-500" />
                  <span className="text-emerald-400 font-medium">
                    In Stock ({stock} available)
                  </span>
                </>
              )}
            </div>

            {/* Sale Countdown Timer */}
            {saleTimer > 0 && <CountdownTimer durationHours={saleTimer} />}

            {/* Quantity & Buttons */}
            {!isOutOfStock && (
              <div className="space-y-3">
                {/* Quantity selector */}
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-400">Quantity:</span>
                  <div className="flex items-center bg-gray-800 rounded-lg border border-gray-700">
                    <button
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="px-4 py-2 text-white hover:bg-gray-700 rounded-l-lg transition-colors"
                    >
                      -
                    </button>
                    <span className="px-4 py-2 text-white font-medium min-w-[3rem] text-center">
                      {qty}
                    </span>
                    <button
                      onClick={() => setQty((q) => Math.min(stock, q + 1))}
                      className="px-4 py-2 text-white hover:bg-gray-700 rounded-r-lg transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Add to Cart button */}
                <button
                  onClick={handleAddToCart}
                  className="w-full flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Add to Cart
                </button>

                {/* Buy Now button */}
                <button
                  onClick={handleBuyNow}
                  className="w-full flex items-center justify-center bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 px-6 rounded-lg transition-all shadow-lg shadow-orange-500/20"
                >
                  <Zap className="h-5 w-5 mr-2" />
                  Buy Now
                </button>

                {saleTimer > 0 && (
                  <p className="text-xs text-center text-orange-400/70">
                    🔥 Special offer price — buy before the timer runs out!
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-12">
          <ReviewsSection productId={id} />
        </div>
      </div>

      {/* Social Proof Popup */}
      <SocialProofPopup productName={product.name} />
    </div>
  );
};

export default ProductDetailPage;
