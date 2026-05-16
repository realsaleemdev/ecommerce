import { useEffect, useState } from "react";
import { Clock, Flame } from "lucide-react";

/**
 * Repeating countdown timer.
 * `durationHours` is the total cycle length. The timer computes how far into
 * the current cycle we are and counts down to the next reset. When it hits 0
 * it silently restarts, so customers always see urgency.
 */
const CountdownTimer = ({ durationHours = 2 }) => {
  const durationMs = durationHours * 3600 * 1000;

  const getRemaining = () => {
    const now = Date.now();
    const elapsed = now % durationMs;
    return durationMs - elapsed;
  };

  const [remaining, setRemaining] = useState(getRemaining);

  useEffect(() => {
    const id = setInterval(() => setRemaining(getRemaining()), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durationMs]);

  const totalSecs = Math.max(0, Math.floor(remaining / 1000));
  const hours = Math.floor(totalSecs / 3600);
  const minutes = Math.floor((totalSecs % 3600) / 60);
  const seconds = totalSecs % 60;
  const pad = (n) => String(n).padStart(2, "0");

  // Urgency level for color
  const isUrgent = totalSecs < 1800; // < 30 min
  const urgentClass = isUrgent ? "text-red-400" : "text-orange-400";

  return (
    <div className="rounded-lg border border-orange-500/30 bg-gradient-to-r from-orange-500/10 via-red-500/5 to-orange-500/10 p-4">
      <div className="flex items-center gap-2 mb-2">
        <Flame className={`h-5 w-5 ${urgentClass} animate-pulse`} />
        <span className="text-sm font-bold text-orange-400 uppercase tracking-wide">
          Limited Time Offer
        </span>
      </div>

      <div className="flex items-center gap-3">
        <Clock className={`h-5 w-5 ${urgentClass}`} />
        <span className="text-sm text-gray-300">Offer ends in:</span>
        <div className="flex items-center gap-1">
          {/* Hours */}
          <div className="flex flex-col items-center">
            <span
              className={`min-w-[2.5rem] rounded-md bg-gray-900 px-2 py-1.5 text-center text-lg font-bold tabular-nums ${urgentClass}`}
            >
              {pad(hours)}
            </span>
            <span className="mt-0.5 text-[10px] text-gray-500 uppercase">hrs</span>
          </div>
          <span className={`text-lg font-bold ${urgentClass} -mt-3`}>:</span>
          {/* Minutes */}
          <div className="flex flex-col items-center">
            <span
              className={`min-w-[2.5rem] rounded-md bg-gray-900 px-2 py-1.5 text-center text-lg font-bold tabular-nums ${urgentClass}`}
            >
              {pad(minutes)}
            </span>
            <span className="mt-0.5 text-[10px] text-gray-500 uppercase">min</span>
          </div>
          <span className={`text-lg font-bold ${urgentClass} -mt-3`}>:</span>
          {/* Seconds */}
          <div className="flex flex-col items-center">
            <span
              className={`min-w-[2.5rem] rounded-md bg-gray-900 px-2 py-1.5 text-center text-lg font-bold tabular-nums ${urgentClass}`}
            >
              {pad(seconds)}
            </span>
            <span className="mt-0.5 text-[10px] text-gray-500 uppercase">sec</span>
          </div>
        </div>
      </div>

      {isUrgent && (
        <p className="mt-2 text-xs text-red-400/80 animate-pulse">
          ⚡ Hurry! This deal is about to expire!
        </p>
      )}
    </div>
  );
};

export default CountdownTimer;
