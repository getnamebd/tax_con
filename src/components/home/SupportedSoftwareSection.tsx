"use client";

import React, { useEffect, useRef, useState } from "react";

function SoftwareLogosSet() {
  return (
    <div className="flex items-center gap-8 sm:gap-10 shrink-0 pr-8 sm:pr-10">
      {/* 1. QuickBooks (Direct SVG URL) */}
      <div className="inline-flex items-center gap-2 shrink-0">
        <img
          src="https://brandlogos.sgp1.digitaloceanspaces.com/svg/simple-icons/quickbooks.svg"
          alt="QuickBooks"
          className="h-7 sm:h-8 w-auto object-contain"
        />
        <span className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
          quickbooks
        </span>
      </div>

      {/* 2. Xero */}
      <div className="flex shrink-0 items-center justify-center w-11 h-11 rounded-full bg-[#13B5EA] text-white font-bold text-sm tracking-tight">
        xero
      </div>

      {/* 3. Sage */}
      <span className="shrink-0 text-[28px] font-bold tracking-tighter text-[#00D639] leading-none">
        sage
      </span>

      {/* 4. IRIS */}
      <div className="flex shrink-0 items-end gap-0.5">
        <div className="flex items-end gap-[2px] h-5 mr-1 mb-0.5">
          <span className="w-1 h-1.5 bg-[#E60000] rounded-sm" />
          <span className="w-1 h-3 bg-[#00A8E8] rounded-sm" />
          <span className="w-1 h-5 bg-[#0077C8] rounded-sm" />
        </div>
        <span className="text-[26px] font-semibold tracking-tight text-[#0F294A] leading-none">
          IRIS
        </span>
      </div>

      {/* 5. BrightPay */}
      <div className="flex shrink-0 items-center gap-1.5">
        <span className="w-7 h-7 rounded-full bg-[#FFC20E] text-white font-black text-xs flex items-center justify-center">
          bp
        </span>
        <span className="text-lg font-medium tracking-tight text-[#1E293B]">
          brightpay
        </span>
      </div>

      {/* 6. Capium */}
      <div className="flex shrink-0 items-center gap-1.5">
        <span className="w-8 h-8 rounded-full border-[5px] border-[#9F6CE6] border-r-transparent flex items-center justify-center" />
        <span className="text-sm font-extrabold tracking-widest text-[#3B2667]">
          CAPIUM
        </span>
      </div>

      {/* 7. Odoo (Official Direct SVG URL) */}
      <img
        src="https://odoocdn.com/openerp_website/static/src/img/assets/svg/odoo_logo.svg"
        alt="Odoo"
        className="h-16 sm:h-15 w-auto shrink-0 object-contain"
      />

      {/* 8. Wave */}
      <div className="flex shrink-0 items-center gap-1.5">
        <svg
          className="w-10 h-10 text-[#1C8CFF]"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M2 14c1.5-4 3.5-6 5.5-6s2.5 4 4.5 4 3-7 5-7 3.5 5 5 5v2c-2 0-3-3.5-4.5-3.5S15 16 12.5 16s-3.5-4.5-5-4.5S4.5 15 3.5 17L2 14z" />
        </svg>
        <span className="text-xl font-bold tracking-tight text-[#0F172A]">
          wave
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <svg
          className="w-10 h-10 text-[#1C8CFF]"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M2 14c1.5-4 3.5-6 5.5-6s2.5 4 4.5 4 3-7 5-7 3.5 5 5 5v2c-2 0-3-3.5-4.5-3.5S15 16 12.5 16s-3.5-4.5-5-4.5S4.5 15 3.5 17L2 14z" />
        </svg>
        <span className="text-xl font-bold tracking-tight text-[#0F172A]">
          wave
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <svg
          className="w-10 h-10 text-[#1C8CFF]"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M2 14c1.5-4 3.5-6 5.5-6s2.5 4 4.5 4 3-7 5-7 3.5 5 5 5v2c-2 0-3-3.5-4.5-3.5S15 16 12.5 16s-3.5-4.5-5-4.5S4.5 15 3.5 17L2 14z" />
        </svg>
        <span className="text-xl font-bold tracking-tight text-[#0F172A]">
          wave
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <svg
          className="w-10 h-10 text-[#1C8CFF]"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M2 14c1.5-4 3.5-6 5.5-6s2.5 4 4.5 4 3-7 5-7 3.5 5 5 5v2c-2 0-3-3.5-4.5-3.5S15 16 12.5 16s-3.5-4.5-5-4.5S4.5 15 3.5 17L2 14z" />
        </svg>
        <span className="text-xl font-bold tracking-tight text-[#0F172A]">
          wave
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <svg
          className="w-10 h-10 text-[#1C8CFF]"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M2 14c1.5-4 3.5-6 5.5-6s2.5 4 4.5 4 3-7 5-7 3.5 5 5 5v2c-2 0-3-3.5-4.5-3.5S15 16 12.5 16s-3.5-4.5-5-4.5S4.5 15 3.5 17L2 14z" />
        </svg>
        <span className="text-xl font-bold tracking-tight text-[#0F172A]">
          wave
        </span>
      </div>
    </div>
  );
}

export default function SupportedSoftwareSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);

  const [shouldAutoScroll, setShouldAutoScroll] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const checkOverflow = () => {
      const container = containerRef.current;
      const firstSet = firstSetRef.current;
      if (!container || !firstSet) return;
      setShouldAutoScroll(firstSet.scrollWidth > container.clientWidth + 8);
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, []);

  return (
    <section
      id="software-support"
      className="bg-white py-10 border-t border-slate-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B63B6] mb-3">
          SOFTWARE WE SUPPORT
        </p>

        <div
          ref={containerRef}
          className="relative overflow-hidden py-1"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div
            className={`flex items-center ${
              shouldAutoScroll
                ? "w-max animate-software-scroll"
                : "justify-between overflow-x-auto"
            }`}
            style={{
              animationPlayState: isPaused ? "paused" : "running",
            }}
          >
            <div ref={firstSetRef}>
              <SoftwareLogosSet />
            </div>

            {shouldAutoScroll && (
              <div aria-hidden="true">
                <SoftwareLogosSet />
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes softwareScroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-software-scroll {
          animation: softwareScroll 24s linear infinite;
        }
      `}</style>
    </section>
  );
}