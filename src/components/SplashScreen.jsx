import { useEffect, useState } from "react";

const SplashScreen = ({ onFinish }) => {
  const [phase, setPhase] = useState("enter"); // enter → hold → exit

  useEffect(() => {
    // Phase 1: enter animations play (CSS handles this)
    const holdTimer = setTimeout(() => setPhase("hold"), 100);
    // Phase 2: after 2.5s total, start exit
    const exitTimer = setTimeout(() => setPhase("exit"), 2500);
    // Phase 3: after exit animation (0.6s), unmount
    const doneTimer = setTimeout(() => onFinish(), 3100);

    return () => {
      clearTimeout(holdTimer);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      className={`splash-root ${phase === "exit" ? "splash-exit" : ""}`}
      aria-hidden="true"
    >
      {/* Animated background particles */}
      <div className="splash-particles">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="splash-particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${2 + Math.random() * 3}s`,
              width: `${2 + Math.random() * 4}px`,
              height: `${2 + Math.random() * 4}px`,
            }}
          />
        ))}
      </div>

      {/* Glowing ring */}
      <div className="splash-ring-container">
        <div className="splash-ring" />
        <div className="splash-ring splash-ring-2" />
      </div>

      {/* Logo / Brand */}
      <div className="splash-content">
        <div className="splash-icon">
          <svg
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="splash-bag-icon"
          >
            <path
              d="M14 16C14 10.477 18.477 6 24 6C29.523 6 34 10.477 34 16"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M8 18H40L37 42H11L8 18Z"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinejoin="round"
              fill="none"
            />
            <circle cx="24" cy="30" r="3" fill="currentColor" />
          </svg>
        </div>

        <h1 className="splash-title">E-Commerce</h1>
        <p className="splash-subtitle">Premium Shopping Experience</p>

        {/* Loading bar */}
        <div className="splash-loader-track">
          <div className="splash-loader-bar" />
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
