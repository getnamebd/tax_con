"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import DescriptionHtmlList from "@/src/components/admin/DescriptionHtmlList";
import { listServices } from "@/src/services/serviceCatalogService";
import { listPublicMetaData } from "@/src/services/metaDataService";
import type { AdminServiceItem } from "@/src/types/service";

const DEFAULT_WHATSAPP = "";

function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function formatHours(comparePrice: number | null): string | null {
  if (comparePrice === null || comparePrice === undefined || Number.isNaN(comparePrice)) {
    return null;
  }
  if (comparePrice <= 0) return null;
  const val = Number.isInteger(comparePrice)
    ? String(comparePrice)
    : comparePrice.toFixed(1);
  return `${val} Hours`;
}

export default function TrainingProgramsSection() {
  const [programs, setPrograms] = useState<AdminServiceItem[]>([]);
  const [fallbackWhatsapp, setFallbackWhatsapp] = useState(DEFAULT_WHATSAPP);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadPrograms() {
      setLoading(true);
      try {
        const [items, metaItems] = await Promise.all([
          listServices({ status: "active", section_type: "training_programs" }),
          listPublicMetaData().catch(() => []),
        ]);

        if (!active) return;
        setPrograms(items);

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
        setPrograms([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPrograms();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const checkOverflow = () => {
      const parentWidth = el.parentElement?.clientWidth ?? 0;
      setShouldAutoScroll(
        programs.length > 0 && el.scrollWidth > parentWidth + 8
      );
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [programs]);

  const renderedPrograms = useMemo(() => {
    if (!shouldAutoScroll) return programs;
    return [...programs, ...programs];
  }, [programs, shouldAutoScroll]);

  return (
    <section id="training" className="bg-[#F2F7FC] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B63B6] mb-6">
          PRACTICAL TRAINING PROGRAMS
        </p>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-48 rounded-xl border border-slate-200 bg-white/80 animate-pulse"
              />
            ))}
          </div>
        ) : programs.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No training programs available right now.
          </div>
        ) : (
          <div
            className="relative overflow-hidden"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div
              ref={trackRef}
              className={`flex gap-4 ${
                shouldAutoScroll ? "w-max animate-training-scroll" : "flex-wrap"
              }`}
              style={{
                animationPlayState: isPaused ? "paused" : "running",
              }}
            >
              {renderedPrograms.map((program, idx) => {
                const hoursLabel = formatHours(program.comparePrice);
                const hasHtmlList = /<li[\s>]/i.test(program.description || "");
                const plainDesc = stripHtmlTags(program.description || "");

                const waTarget =
                  program.whatsappNumber?.replace(/[^\d]/g, "") ||
                  fallbackWhatsapp;
                const waText = `Hello, I want to enroll in the ${program.serviceName} training program${
                  hoursLabel ? ` (${hoursLabel})` : ""
                }.`;
                const waLink = `https://wa.me/${waTarget}?text=${encodeURIComponent(
                  waText
                )}`;

                return (
                  <div
                    key={`${program.id}-${idx}`}
                    className="w-[220px] sm:w-[235px] shrink-0 bg-white rounded-xl border border-slate-200 shadow-xs p-4 flex flex-col justify-between hover:shadow-md transition-shadow"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-[#033163] leading-tight">
                          {program.serviceName}
                        </h3>
                        {hoursLabel && (
                          <span className="shrink-0 px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold whitespace-nowrap">
                            {hoursLabel}
                          </span>
                        )}
                      </div>

                      {hasHtmlList ? (
                        <div className="mt-2">
                          <DescriptionHtmlList html={program.description} />
                        </div>
                      ) : (
                        <p className="mt-2 text-[11px] text-slate-600 leading-relaxed">
                          {plainDesc}
                        </p>
                      )}
                    </div>

                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-[#25B965] hover:bg-[#1FA156] text-white text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      Enroll Now
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes trainingScroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-training-scroll {
          animation: trainingScroll 30s linear infinite;
        }
      `}</style>
    </section>
  );
}