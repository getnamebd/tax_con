"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, MessageCircle } from "lucide-react";
import { listServices } from "@/src/services/serviceCatalogService";
import { listPublicMetaData } from "@/src/services/metaDataService";
import type { AdminServiceItem } from "@/src/types/service";

const DEFAULT_WHATSAPP = "";

interface ParsedListItem {
  html: string;
  color?: string;
}

function isSafeColor(color?: string | null): string | undefined {
  if (!color) return undefined;
  const trimmed = color.trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(trimmed)) return trimmed;
  if (/^(rgb|rgba|hsl|hsla)\([^)]+\)$/i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z]{2,24}$/.test(trimmed)) return trimmed;
  return undefined;
}

function sanitizeHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "");
}

function extractHtmlListItems(description: string): ParsedListItem[] {
  if (!description?.trim() || typeof window === "undefined") return [];

  const parser = new DOMParser();
  const doc = parser.parseFromString(description, "text/html");
  const listItems = Array.from(doc.querySelectorAll("li"));

  if (listItems.length === 0) return [];

  return listItems.map((li) => {
    const liColor = isSafeColor(li.getAttribute("data-color") || li.style.color);
    const coloredChild = li.querySelector("[style*='color'], [data-color]");
    const color =
      isSafeColor(
        coloredChild?.getAttribute("data-color") ||
          (coloredChild as HTMLElement | null)?.style?.color
      ) || liColor;

    return {
      html: sanitizeHtml(li.innerHTML),
      color,
    };
  });
}

function formatPrice(amount: number, currency: "USD" | "GBP"): string {
  const symbol = currency === "USD" ? "$" : "£";
  const value = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return `${symbol}${value}`;
}

export default function PricingPlansSection() {
  const [plans, setPlans] = useState<AdminServiceItem[]>([]);
  const [fallbackWhatsapp, setFallbackWhatsapp] = useState(DEFAULT_WHATSAPP);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadPlans() {
      setLoading(true);
      try {
        const [items, metaItems] = await Promise.all([
          listServices({ status: "active", section_type: "monthly_plan" }),
          listPublicMetaData().catch(() => []),
        ]);

        if (!active) return;
        setPlans(items.slice(0, 3));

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
        setPlans([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPlans();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="monthly_plan" className="bg-[#F2F7FC] pb-10 pt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B63B6]">
            PRICING PLANS
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#033163]">
            Select Your Monthly Plan
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 rounded-2xl border border-slate-200 bg-white/80 animate-pulse"
              />
            ))}
          </div>
        ) : plans.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No monthly plans available right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {plans.map((plan, idx) => {
              const variant =
                idx === 0 ? "basic" : idx === 1 ? "growth" : "enterprise";
              const isGrowth = variant === "growth";
              const isBasic = variant === "basic";

              const cardBg = isGrowth
                ? "bg-[#033163] text-white border-[#033163] shadow-xl scale-[1.01]"
                : "bg-white text-[#033163] border-slate-200 shadow-sm";

              const titleColor = isBasic
                ? "text-emerald-600"
                : isGrowth
                ? "text-white"
                : "text-purple-700";

              const priceColor = isBasic
                ? "text-emerald-600"
                : isGrowth
                ? "text-white"
                : "text-purple-700";

              const checkColor = isBasic
                ? "text-emerald-500"
                : isGrowth
                ? "text-[#FFD43B]"
                : "text-purple-600";

              const detailsBtnClass = isBasic
                ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                : isGrowth
                ? "bg-[#1971C2] hover:bg-[#1C7ED6] text-white"
                : "bg-purple-600 hover:bg-purple-700 text-white";

              const listItems = extractHtmlListItems(plan.description);
              const waTarget =
                plan.whatsappNumber?.replace(/[^\d]/g, "") || fallbackWhatsapp;
              const waText = `Hello, I want to know about the ${plan.serviceName} (${formatPrice(
                plan.price,
                plan.currency
              )}/month).`;
              const waLink = `https://wa.me/${waTarget}?text=${encodeURIComponent(
                waText
              )}`;

              return (
                <div
                  key={plan.id}
                  className={`relative rounded-2xl border p-6 sm:p-7 flex flex-col justify-between transition-transform ${cardBg}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className={`text-sm font-extrabold tracking-wide ${titleColor}`}
                      >
                        {plan.serviceName}
                      </h3>
                      {isGrowth && (
                        <span className="px-3 py-1 rounded-full bg-[#1971C2] text-white text-[11px] font-bold">
                          Most Popular
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex items-baseline gap-1">
                      <span className={`text-4xl font-extrabold ${priceColor}`}>
                        {formatPrice(plan.price, plan.currency)}
                      </span>
                      <span
                        className={`text-sm font-semibold ${
                          isGrowth ? "text-slate-200" : "text-slate-500"
                        }`}
                      >
                        /month
                      </span>
                    </div>

                    <hr
                      className={`my-5 ${
                        isGrowth ? "border-white/15" : "border-slate-200"
                      }`}
                    />

                    {listItems.length > 0 && (
                      <ul className="space-y-3 text-sm font-medium">
                        {listItems.map((item, itemIdx) => (
                          <li
                            key={itemIdx}
                            className="flex items-start gap-2.5"
                          >
                            <Check
                              className={`w-4 h-4 shrink-0 mt-0.5 stroke-[3] ${checkColor}`}
                              style={
                                item.color ? { color: item.color } : undefined
                              }
                            />
                            <span
                              className={
                                isGrowth ? "text-slate-100" : "text-slate-700"
                              }
                              style={
                                item.color ? { color: item.color } : undefined
                              }
                              dangerouslySetInnerHTML={{ __html: item.html }}
                            />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-3 rounded-lg text-xs font-extrabold tracking-wide bg-[#25B965] hover:bg-[#1FA156] text-white inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      WhatsApp Us
                    </a>
                    <Link
                      href={`/services/${plan.id}`}
                      className={`w-full py-2.5 px-3 rounded-lg text-xs font-extrabold tracking-wide text-center transition-colors ${detailsBtnClass}`}
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}