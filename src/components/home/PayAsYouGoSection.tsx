"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Briefcase, MessageCircle } from "lucide-react";
import { LUCIDE_ICON_MAP } from "@/src/data/lucideIcons";
import { listServices } from "@/src/services/serviceCatalogService";
import { listPublicMetaData } from "@/src/services/metaDataService";
import type { AdminServiceItem } from "@/src/types/service";

const DEFAULT_WHATSAPP = "";

function formatPrice(amount: number, currency: "USD" | "GBP"): string {
  const symbol = currency === "USD" ? "$" : "£";
  const value = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return `${symbol}${value}`;
}

export default function PayAsYouGoSection() {
  const [services, setServices] = useState<AdminServiceItem[]>([]);
  const [fallbackWhatsapp, setFallbackWhatsapp] = useState(DEFAULT_WHATSAPP);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadHourlyServices() {
      setLoading(true);
      try {
        const [items, metaItems] = await Promise.all([
          listServices({ status: "active", section_type: "per_hour_services" }),
          listPublicMetaData().catch(() => []),
        ]);

        if (!active) return;
        setServices(items);

        const metaMap = new Map(
          metaItems.map((m) => [
            m.meta_name.trim().toLowerCase(),
            m.meta_txt.trim(),
          ])
        );
        const rawWa =
          metaMap.get("whatsapp number") ||
          metaMap.get("whatsapp") ||
          DEFAULT_WHATSAPP;
        const digits = rawWa.replace(/[^\d]/g, "");
        if (digits) setFallbackWhatsapp(digits);
      } catch {
        if (!active) return;
        setServices([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadHourlyServices();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const checkOverflow = () => {
      // Duplicate set renders when shouldAutoScroll is true; check against parent width
      const parentWidth = el.parentElement?.clientWidth ?? 0;
      setShouldAutoScroll(services.length > 0 && el.scrollWidth > parentWidth + 8);
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [services]);

  const renderedItems = useMemo(() => {
    if (!shouldAutoScroll) return services;
    return [...services, ...services];
  }, [services, shouldAutoScroll]);

  return (
    <section id="hourly-services" className="bg-white py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B63B6]">
            PER HOUR SERVICES
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#033163]">
            Pay-As-You-Go / Per Hour Services
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <div
                key={n}
                className="h-44 rounded-xl border border-slate-200 bg-slate-100/80 animate-pulse"
              />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 py-8 text-center text-sm text-slate-500">
            No per-hour services available right now.
          </div>
        ) : (
          <div
            className="relative overflow-hidden"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div
              ref={trackRef}
              className={`flex gap-3.5 ${
                shouldAutoScroll ? "w-max animate-hourly-scroll" : "flex-wrap"
              }`}
              style={{
                animationPlayState: isPaused ? "paused" : "running",
              }}
            >
              {renderedItems.map((item, idx) => {
                const Icon = LUCIDE_ICON_MAP[item.icon] || Briefcase;
                const waTarget =
                  item.whatsappNumber?.replace(/[^\d]/g, "") || fallbackWhatsapp;
                const waText = `Hello, I need help with ${item.serviceName} (${formatPrice(
                  item.price,
                  item.currency
                )}/hr).`;
                const waLink = `https://wa.me/${waTarget}?text=${encodeURIComponent(
                  waText
                )}`;

                return (
                  <div
                    key={`${item.id}-${idx}`}
                    className="w-[185px] sm:w-[195px] shrink-0 bg-white rounded-xl border border-slate-200 shadow-xs p-4 flex flex-col items-center text-center justify-between hover:shadow-md transition-shadow"
                  >
                    <div className="flex flex-col items-center">
                      <Icon className="w-8 h-8 text-[#033163] mb-3" />
                      <h3 className="text-xs font-extrabold text-[#033163] leading-snug">
                        {item.serviceName}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600">
                        from{" "}
                        <span className="font-extrabold text-[#033163]">
                          {formatPrice(item.price, item.currency)}
                        </span>{" "}
                        /hr
                      </p>
                    </div>

                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-[#25B965] hover:bg-[#1FA156] text-white text-[11px] font-bold transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      WhatsApp Us
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes hourlyScroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-hourly-scroll {
          animation: hourlyScroll 28s linear infinite;
        }
      `}</style>
    </section>
  );
}