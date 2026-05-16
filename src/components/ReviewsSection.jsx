import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, Loader, MessageSquare, Send, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import StarRating from "./StarRating";
import { useReviewStore } from "../stores/useReviewStore";
import { useUserStore } from "../stores/useUserStore";

const formatRelative = (iso) => {
  const date = new Date(iso);
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 7 * 86400) return `${Math.floor(diff / 86400)}d ago`;
  return date.toLocaleDateString();
};

/**
 * Reviews list + write-review form for a single product.
 */
const ReviewsSection = ({ productId }) => {
  const { user } = useUserStore();
  const {
    byProduct,
    loadingProductId,
    fetchReviews,
    submitReview,
    deleteReview,
  } = useReviewStore();
  const reviews = byProduct[productId] || [];

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!productId) return;
    fetchReviews(productId);
    const interval = setInterval(() => fetchReviews(productId), 30_000);
    return () => clearInterval(interval);
  }, [productId, fetchReviews]);

  const myReview = useMemo(
    () => (user ? reviews.find((r) => r.user?._id === user._id) : null),
    [reviews, user]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!user) return toast.error("Please log in to write a review");
    if (rating < 1) return toast.error("Please select a rating");
    if (!comment.trim()) return toast.error("Please write a comment");

    setSubmitting(true);
    try {
      await submitReview(productId, { rating, comment: comment.trim() });
      setRating(0);
      setComment("");
    } catch {
      /* toast handled in store */
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (review) => {
    if (window.confirm("Remove your review?")) {
      deleteReview(review._id, productId);
    }
  };

  const canDelete = (review) =>
    user &&
    (user._id === review.user?._id || user.role === "admin");

  const isLoadingThis = loadingProductId === productId && !reviews.length;

  // Compute average rating
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  return (
    <section className="rounded-lg border border-gray-700 bg-gray-800 p-4 sm:p-6">
      <header className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-emerald-400" />
          <h2 className="text-lg font-semibold text-emerald-400 sm:text-xl">
            Customer Reviews ({reviews.length})
          </h2>
        </div>
        {reviews.length > 0 && (
          <div className="flex items-center gap-2">
            <StarRating value={avgRating} size="sm" />
            <span className="text-sm text-gray-400">
              {avgRating.toFixed(1)} / 5
            </span>
          </div>
        )}
      </header>

      {/* Write-review form */}
      {user ? (
        myReview ? (
          <div className="mb-4 rounded-md bg-emerald-500/10 p-3 text-sm text-emerald-300">
            You already reviewed this product. Thanks for sharing your
            feedback!
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mb-6 space-y-3 rounded-md border border-gray-600 bg-gray-700/50 p-4"
          >
            <p className="text-sm font-medium text-white">Write a review</p>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">Your rating:</span>
              <StarRating value={rating} onChange={setRating} size="lg" />
            </div>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={1000}
              placeholder="Share what you liked or didn't..."
              className="block w-full rounded-md bg-gray-700 border border-gray-600 py-2.5 px-3 text-sm text-white placeholder-gray-400 focus:border-emerald-500 focus:ring-emerald-500 focus:outline-none resize-none"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">
                {comment.length}/1000
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader className="mr-2 h-4 w-4 animate-spin" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Post Review
                  </>
                )}
              </button>
            </div>
          </form>
        )
      ) : (
        <div className="mb-4 rounded-md bg-gray-700 p-3 text-sm text-gray-400">
          Please log in to write a review.
        </div>
      )}

      {/* Reviews List */}
      {isLoadingThis ? (
        <div className="py-8 text-center">
          <Loader className="mx-auto h-5 w-5 animate-spin text-emerald-400" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="py-8 text-center text-sm text-gray-500">
          No reviews yet. Be the first to share your experience!
        </div>
      ) : (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <li
              key={review._id}
              className="rounded-md border border-gray-700 bg-gray-700/30 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-white">
                      {review.user?.name || "Anonymous"}
                    </span>
                    {review.verifiedPurchase && (
                      <span
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-medium text-emerald-300"
                        title="This member has ordered this product"
                      >
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <StarRating value={review.rating} size="sm" />
                    <span className="text-xs text-gray-500">
                      {formatRelative(review.createdAt)}
                    </span>
                  </div>
                </div>
                {canDelete(review) && (
                  <button
                    type="button"
                    onClick={() => handleDelete(review)}
                    className="text-gray-500 hover:text-red-400 transition-colors"
                    aria-label="Delete review"
                    title="Delete review"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="mt-2 whitespace-pre-line text-sm text-gray-300">
                {review.comment}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default ReviewsSection;
