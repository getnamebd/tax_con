"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Briefcase, MessageCircle, ChevronDown } from "lucide-react";
import { LUCIDE_ICON_MAP } from "@/src/data/lucideIcons";
import DescriptionHtmlList from "@/src/components/admin/DescriptionHtmlList";
import {
  listCategories,
  listServices,
  resolveServiceAssetUrl,
} from "@/src/services/serviceCatalogService";
import { listPublicMetaData } from "@/src/services/metaDataService";
import type { AdminServiceItem, CategoryItem } from "@/src/types/service";

const DEFAULT_WHATSAPP = "";

function formatMoney(amount: number, currency: "USD" | "GBP"): string {
  const symbol = currency === "USD" ? "$" : "£";
  const formatted = Number.isInteger(amount)
    ? String(amount)
    : amount.toFixed(2);
  return `${symbol}${formatted}`;
}

function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export default function OutsourcedServicesPage() {
  const [services, setServices] = useState<AdminServiceItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [whatsappNumber, setWhatsappNumber] = useState<string>(DEFAULT_WHATSAPP);

  const [activeCategoryId, setActiveCategoryId] = useState<"all" | number>(
    "all"
  );
  const [sortBy, setSortBy] = useState<"default" | "low-high" | "high-low">(
    "default"
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      setLoading(true);
      setError("");
      try {
        const [cats, serviceItems, metaItems] = await Promise.all([
          listCategories().catch(() => []),
          listServices({ status: "active", section_type: "service" }),
          listPublicMetaData().catch(() => []),
        ]);

        if (!active) return;

        setCategories(cats);
        setServices(serviceItems);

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
        const digitsOnly = rawWa.replace(/[^\d]/g, "");
        if (digitsOnly) setWhatsappNumber(digitsOnly);
      } catch (err: unknown) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load services."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  const filteredServices = useMemo(() => {
    const list =
      activeCategoryId === "all"
        ? [...services]
        : services.filter((item) => item.categoryId === activeCategoryId);

    if (sortBy === "low-high") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "high-low") {
      list.sort((a, b) => b.price - a.price);
    }
    return list;
  }, [activeCategoryId, services, sortBy]);

  return (
    <div className="flex flex-col bg-[#F5FAFF] text-[#032B5A]" id="services">
      {/* Filter Bar + Services Grid */}
      <section className="w-full bg-[#FFF]">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
          {/* Filter Pills & Sort */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-7">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveCategoryId("all")}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  activeCategoryId === "all"
                    ? "bg-[#032B5A] text-white shadow-sm"
                    : "bg-[#E8F1FA] text-[#032B5A] hover:bg-[#DCE8F5]"
                }`}
              >
                All Services ({services.length})
              </button>

              {categories.map((cat) => {
                const isActive = activeCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategoryId(cat.id)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? "bg-[#032B5A] text-white shadow-sm"
                        : "bg-[#E8F1FA] text-[#032B5A] hover:bg-[#DCE8F5]"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            {/* Sort Dropdown */}
            <div className="relative self-start md:self-auto shrink-0">
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as "default" | "low-high" | "high-low"
                  )
                }
                className="appearance-none bg-white border border-slate-200 rounded-lg pl-4 pr-9 py-2 text-xs font-bold text-[#032B5A] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0B63B6]/30 cursor-pointer"
              >
                <option value="default">Sort by: Default</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
              </select>
              <ChevronDown className="pointer-events-none w-4 h-4 text-slate-600 absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {/* 3-Column Cards Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-64 rounded-xl border border-slate-200 bg-slate-100/80 animate-pulse"
                />
              ))}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 py-12 text-center text-sm text-slate-500">
              No services found in this category.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filteredServices.map((service) => {
                const Icon = LUCIDE_ICON_MAP[service.icon] || Briefcase;
                const waTarget =
                  service.whatsappNumber.replace(/[^\d]/g, "") || whatsappNumber;
                const waText = `Hello, I am interested in ${service.serviceName} (${formatMoney(
                  service.price,
                  service.currency
                )}).`;
                const waLink = `https://wa.me/${waTarget}?text=${encodeURIComponent(
                  waText
                )}`;

                const hasHtmlList = /<li[\s>]/i.test(service.description || "");
                const plainDesc = stripHtmlTags(service.description || "");

                return (
                  <div
                    key={service.id}
                    className="bg-white rounded-xl border border-slate-200/90 shadow-[0_4px_14px_rgba(3,49,99,0.06)] p-4 sm:p-5 flex flex-col justify-between hover:shadow-md transition-shadow"
                  >
                    {/* Top Icon/Image + Title + Description */}
                    <div className="flex items-start gap-4 mb-4">
                      {service.imageUrl ? (
                        <img
                          src={resolveServiceAssetUrl(service.imageUrl)}
                          alt={service.serviceName}
                          className="w-16 h-16 rounded-xl object-cover border border-sky-100 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#E6F1FC] to-[#F4F9FF] border border-sky-100 flex items-center justify-center shrink-0">
                          <Icon className="w-9 h-9 text-[#033163] stroke-[1.75]" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h2 className="text-base sm:text-[17px] font-extrabold text-[#032B5A] leading-tight">
                          {service.serviceName}
                        </h2>
                        {hasHtmlList ? (
                          <div className="mt-1.5">
                            <DescriptionHtmlList html={service.description} />
                          </div>
                        ) : (
                          <p className="mt-1.5 text-xs text-slate-600 leading-relaxed line-clamp-3">
                            {plainDesc || "Professional outsourcing service."}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Red Price Banner */}
                    <div className="bg-[#DC1C24] text-white rounded-lg px-4 py-2.5 flex items-center justify-between gap-2 mb-3">
                      <div className="text-[11px] sm:text-xs font-semibold leading-snug">
                        {service.comparePrice !== null && (
                          <div className="flex items-center gap-2">
                            <span className="opacity-95">
                              {service.currency === "USD" ? "US Price" : "UK Price"}
                            </span>
                            <span className="line-through opacity-90 font-bold">
                              {formatMoney(service.comparePrice, service.currency)}
                            </span>
                          </div>
                        )}
                        <div className="font-bold">FSG Outsourcing Price</div>
                      </div>

                      <div className="text-2xl sm:text-[26px] font-black tracking-tight whitespace-nowrap">
                        {formatMoney(service.price, service.currency)}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <Link
                        href={`/services/${service.id}`}
                        className="bg-[#083B66] hover:bg-[#05294A] text-white text-xs font-bold py-2.5 px-3 rounded-md text-center transition-colors"
                      >
                        View Details
                      </Link>
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#25B965] hover:bg-[#1FA156] text-white text-xs font-bold py-2.5 px-3 rounded-md inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        Chat on WhatsApp
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}