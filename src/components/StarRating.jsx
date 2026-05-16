import { Star } from "lucide-react";

/**
 * Read-only or interactive star rating widget.
 * Pass `onChange` to make it interactive.
 */
const StarRating = ({ value = 0, onChange, size = "md" }) => {
  const sizeClass =
    size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5";
  const interactive = typeof onChange === "function";

  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= Math.round(value);
        const StarBtn = interactive ? "button" : "span";
        return (
          <StarBtn
            key={n}
            {...(interactive
              ? {
                  type: "button",
                  onClick: () => onChange(n),
                  "aria-label": `Rate ${n} out of 5`,
                  className: "transition hover:scale-110 cursor-pointer",
                }
              : {})}
          >
            <Star
              className={`${sizeClass} ${
                filled ? "fill-yellow-400 text-yellow-400" : "text-gray-600"
              }`}
            />
          </StarBtn>
        );
      })}
    </div>
  );
};

export default StarRating;
