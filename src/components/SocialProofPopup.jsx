import { useEffect, useState } from "react";
import { ShoppingBag, X } from "lucide-react";

const FIRST_NAMES = [
  "Ahmed", "Ali", "Hassan", "Fatima", "Ayesha", "Omar", "Zain", "Sara",
  "Bilal", "Usman", "Hira", "Maryam", "Hamza", "Imran", "Sana", "Nadia",
  "Kashif", "Rizwan", "Amna", "Zara", "Kamran", "Farhan", "Asma", "Rabia",
  "Tariq", "Nabeel", "Saira", "Mehak", "Danish", "Shoaib",
];

const CITIES = [
  "Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad",
  "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala",
  "Hyderabad", "Bahawalpur", "Sargodha", "Abbottabad",
];

const TIMES = ["just now", "2 min ago", "5 min ago", "8 min ago", "12 min ago"];

const random = (arr) => arr[Math.floor(Math.random() * arr.length)];

/**
 * Floating social-proof notification that appears every ~30 seconds.
 * Shows: "[Name] from [City] purchased this product [time]"
 */
const SocialProofPopup = ({ productName }) => {
  const [notification, setNotification] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const showNotification = () => {
      const name = random(FIRST_NAMES);
      const city = random(CITIES);
      const time = random(TIMES);
      setNotification({ name, city, time });
      setVisible(true);

      // Auto-hide after 5 seconds
      setTimeout(() => setVisible(false), 5000);
    };

    // First one after 8 seconds
    const initialTimeout = setTimeout(showNotification, 8000);

    // Then every 30 seconds
    const interval = setInterval(showNotification, 30000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, []);

  if (!notification || !visible) return null;

  const shortName =
    productName && productName.length > 25
      ? productName.slice(0, 25) + "..."
      : productName || "this product";

  return (
    <div className="fixed bottom-4 left-4 z-50 animate-slideInLeft">
      <div className="flex items-start gap-3 max-w-sm rounded-lg border border-gray-700 bg-gray-800/95 backdrop-blur-sm p-3 shadow-xl shadow-black/30">
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
          <ShoppingBag className="h-5 w-5 text-emerald-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-white">
            <span className="font-semibold text-emerald-400">
              {notification.name}
            </span>{" "}
            from{" "}
            <span className="font-medium text-gray-200">
              {notification.city}
            </span>{" "}
            purchased{" "}
            <span className="font-medium text-white">
              {shortName}
            </span>
          </p>
          <p className="mt-0.5 text-xs text-gray-500">{notification.time}</p>
        </div>
        <button
          onClick={() => setVisible(false)}
          className="flex-shrink-0 text-gray-500 hover:text-gray-300 transition-colors"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default SocialProofPopup;
