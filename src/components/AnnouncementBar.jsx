import { useEffect, useState } from "react";

const AnnouncementBar = () => {
  const [visibleIndex, setVisibleIndex] = useState(0);

  const announcements = [
    "🎉 Free Shipping on orders over $50!",
    "💰 Use code SAVE20 for 20% off",
    "🔥 Flash Sale — Up to 40% off selected items!",
    "📦 Fast & Free Returns within 30 days",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleIndex((prev) => (prev + 1) % announcements.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full bg-emerald-600 text-white py-2 px-4">
      <div className="container mx-auto">
        <div className="flex items-center justify-center gap-3 overflow-hidden">
          <span className="text-xs sm:text-sm font-light tracking-wide text-center transition-all duration-500">
            {announcements[visibleIndex]}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementBar;
