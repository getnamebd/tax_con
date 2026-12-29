
'use client';

import { useEffect, useMemo, useState } from "react";
import { Info } from "lucide-react";
import CallbackRequestModal from "@/src/components/layout/CallbackRequestModal";

import {
  getServiceById,
  resolveServiceAssetUrl,
} from "@/src/services/serviceCatalogService";

import type { AdminServiceItem } from "@/src/types/service";

interface ServicesHeroProps {
  serviceId?: number | string;
  service?: AdminServiceItem | null;
  whatsappNumber?: string;
  onRequestCallback?: () => void;
}

// HTML থেকে plain text তৈরি
function htmlToPlainText(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|li|div|h[1-6])>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) =>
      String.fromCodePoint(Number(code))
    )
    .replace(/&#x([0-9a-f]+);/gi, (_, code) =>
      String.fromCodePoint(parseInt(code, 16))
    )
    .replace(/\s+/g, " ")
    .trim();
}

// Currency formatting
function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

export default function ServicesHero({
  serviceId,
  service: initialService = null,
  whatsappNumber = "447000000000",
  onRequestCallback,
}: ServicesHeroProps) {

  const [open, setOpen] = useState(false);

  const [service, setService] = useState<AdminServiceItem | null>(
    initialService
  );

  const [loading, setLoading] = useState<boolean>(
    Boolean(serviceId && !initialService)
  );

  // Initial service update
  useEffect(() => {
    if (initialService) {
      setService(initialService);
    }
  }, [initialService]);

  // Fetch service by ID
  useEffect(() => {
    if (!serviceId) return;

    let active = true;

    async function loadService() {
      setLoading(true);

      try {
        const data = await getServiceById(serviceId as number | string);

        if (active) {
          setService(data);
        }
      } catch (error) {
        console.error("Service fetch error:", error);

        if (active && !initialService) {
          setService(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadService();

    return () => {
      active = false;
    };
  }, [serviceId, initialService]);

  // Dynamic service information
  const title = service?.serviceName || "Limited Company Accounts (CT600)";

  const categoryLabel =
    service?.categoryName || "";

  const currency = service?.currency || "GBP";

  const priceText =
    service?.price !== undefined
      ? formatMoney(service.price, currency)
      : "£55";

  const comparePriceText =
    service?.comparePrice !== null &&
    service?.comparePrice !== undefined
      ? formatMoney(service.comparePrice, currency)
      : null;

  const feeLabel =
    service?.serviceType === "monthly"
      ? "Monthly fee"
      : service?.serviceType === "hourly"
      ? "Per hour"
      : "Fixed fee";

  // Dynamic WhatsApp number
  const rawWhatsapp = service?.whatsappNumber || whatsappNumber;

  const cleanWhatsapp =
    rawWhatsapp.replace(/[^\d]/g, "") || "447000000000";

  const whatsappUrl = useMemo(() => {
    const msg = `Hello, I would like a quick price check for ${title}.`;

    return `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(msg)}`;
  }, [cleanWhatsapp, title]);

  // Dynamic image
  const imageSrc = service?.imageUrl?.trim()
    ? resolveServiceAssetUrl(service.imageUrl)
    : "";

  // Description as plain text only
  const rawDescription = service?.description?.trim() || "";

  const htmlToPlainText = (html: string): string => {
   if (!html) return "";

   return html
    // Remove script and style
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")

    // Remove complete HTML lists, including their content
    .replace(/<(ul|ol)\b[^>]*>[\s\S]*?<\/\1>/gi, "")

    // Remove remaining HTML tags
    .replace(/<[^>]*>/g, " ")

    // Decode common HTML entities
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")

    // Normalize whitespace
    .replace(/\s+/g, " ")
    .trim();
  };

  const plainDescription = rawDescription
   ? htmlToPlainText(rawDescription)
  : "";

  // Callback button
  const handleCallbackClick = () => {
    if (onRequestCallback) {
      onRequestCallback();
      return;
    }

    setOpen(true);
  };

  return (
    <section className="relative w-full overflow-hidden bg-[#F7F9FC] py-12 px-4 sm:px-6 lg:px-12 lg:py-20">

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-rose-100/50 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl">

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10 lg:gap-16">

          {/* LEFT CONTENT */}
          <div className="flex-1 items-start max-w-2xl">

            <div className="flex items-center gap-3.5 mb-6">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-[0_2px_10px_rgba(15,23,42,0.06)] border border-slate-100">

                <Info
                  className="h-5 w-5 text-[#B44A1E]"
                  strokeWidth={1.9}
                />

              </div>

              <div className="flex items-center gap-2.5">

                <span className="h-[1.5px] w-5 bg-[#0F2C4C]" />

                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#0F2C4C]">
                  {categoryLabel}
                </span>

              </div>

            </div>

            {/* SERVICE NAME */}
            <h1 className="text-[32px] sm:text-[42px] lg:text-[48px] font-extrabold leading-[1.12] tracking-[-0.02em] text-[#0D131F]">
             {loading && !service ? (
               <span className="block w-[75%] h-[42px] sm:h-[52px] lg:h-[60px] rounded-md bg-slate-200 animate-pulse" />
             ) : (
               title
             )}
           </h1>

            {/* SERVICE IMAGE - SHOW FIRST IF AVAILABLE */}
            {imageSrc && (
              <div className="mt-6 rounded-2xl overflow-hidden border border-slate-200/80 bg-white shadow-xs">

                <img
                  src={imageSrc}
                  alt={title}
                  className="w-full max-h-[340px] object-cover object-center"
                />

              </div>
            )}

            {/* DESCRIPTION - PLAIN TEXT ONLY */}
            {loading && !service ? (
              <div className="mt-5 space-y-3">
                <div className="h-4 w-full rounded-md bg-slate-200 animate-pulse" />
                <div className="h-4 w-[95%] rounded-md bg-slate-200 animate-pulse" />
                <div className="h-4 w-[85%] rounded-md bg-slate-200 animate-pulse" />
                <div className="h-4 w-[65%] rounded-md bg-slate-200 animate-pulse" />
              </div>
            ) : plainDescription ? (
              <p className="mt-5 text-[15px] sm:text-[16.5px] leading-[1.7] text-[#4B5563]">
                {plainDescription}
              </p>
            ) : null}

          </div>

          {/* RIGHT PRICE CARD */}
          <div className="w-full lg:w-[400px] xl:w-[420px] shrink-0">

            <div className="rounded-[26px] bg-white p-6 sm:p-8 shadow-[0_12px_40px_rgba(15,23,42,0.06)] border border-slate-100/90">

              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-200/80">

                <span className="relative flex h-3 w-3 items-center justify-center">

                  <span className="h-3 w-3 rounded-full bg-slate-200 flex items-center justify-center">

                    <span className="h-1.5 w-1.5 rounded-full bg-[#0F2C4C]" />

                  </span>

                </span>

                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F2C4C]">
                  Quick Price Check
                </span>

              </div>

              {/* SERVICE PRICE */}
              <div className="mt-6 mb-2 flex items-baseline gap-2.5">

                <span className="text-[14px] font-medium text-[#64748B]">
                  From
                </span>

                <span className="text-[44px] sm:text-[48px] font-extrabold leading-none tracking-[-0.03em] text-[#0D131F]">
                  {priceText}
                </span>

                <span className="text-[14px] font-medium text-[#64748B]">
                  {feeLabel}
                </span>

              </div>

              {/* COMPARE PRICE */}
              {comparePriceText !== null && (
                <div className="text-lg font-medium mb-4 space-y-1">

                  <p className="text-[#930000a1]">

                    {currency === "USD" ? "US Price" : "UK Price"} :{" "}

                    <span className="line-through decoration-2">
                      {comparePriceText}
                    </span>

                  </p>

                  <p className="text-[14px] font-medium text-[#64748B]">
                    FSG Outsourcing Price
                  </p>

                </div>
              )}

              <div className="space-y-3">

                {/* WHATSAPP BUTTON */}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#138A42] hover:bg-[#0F7537] active:scale-[0.99] px-6 py-3.5 text-[15px] font-semibold text-white transition-all shadow-sm"
                >

                  <svg
                    viewBox="0 0 24 24"
                    className="h-[18px] w-[18px] fill-current shrink-0"
                    aria-hidden="true"
                  >

                    <path d="M12.031 2.002c-5.514 0-9.998 4.484-9.998 9.998 0 1.763.458 3.485 1.328 5.004L2 22l5.125-1.344a9.957 9.957 0 0 0 4.906 1.292h.004c5.513 0 9.997-4.485 9.997-9.998 0-2.671-1.04-5.182-2.929-7.071a9.927 9.927 0 0 0-7.072-2.877zm0 18.268h-.003a8.263 8.263 0 0 1-4.212-1.153l-.302-.179-3.133.822.836-3.054-.197-.313a8.248 8.248 0 0 1-1.264-4.393c0-4.563 3.713-8.275 8.279-8.275 2.211 0 4.289.862 5.852 2.426a8.227 8.227 0 0 1 2.423 5.853c-.001 4.563-3.714 8.266-8.279 8.266zm4.54-6.197c-.249-.125-1.472-.726-1.7-.809-.228-.083-.394-.125-.56.125-.166.249-.643.809-.788.975-.145.166-.29.187-.539.062-.249-.125-1.051-.387-2.002-1.235-.74-.66-1.24-1.475-1.385-1.724-.145-.249-.015-.384.109-.508.112-.112.249-.29.373-.435.125-.145.166-.249.249-.415.083-.166.042-.311-.021-.435-.062-.125-.56-1.349-.768-1.847-.202-.486-.407-.42-.56-.428-.145-.007-.311-.009-.477-.009s-.435.062-.663.311c-.228.249-.871.85-.871 2.074s.892 2.406 1.016 2.572c.125.166 1.755 2.68 4.252 3.758.594.256 1.057.409 1.419.524.596.189 1.139.163 1.568.099.478-.071 1.472-.602 1.679-1.183.208-.581.208-1.079.145-1.183-.062-.103-.228-.166-.477-.29z" />

                  </svg>

                  <span>WhatsApp Us</span>

                </a>

                {/* CALLBACK BUTTON */}
                <button
                  type="button"
                  onClick={handleCallbackClick}
                  className="flex w-full items-center justify-center rounded-full bg-white hover:bg-slate-50 active:scale-[0.99] border border-slate-200 px-6 py-3.5 text-[15px] font-semibold text-[#0D131F] transition-all cursor-pointer"
                >

                  Request a Call Back

                </button>

                <CallbackRequestModal
                  isOpen={open}
                  onClose={() => setOpen(false)}
                  defaultService={title}
                />

              </div>

              <p className="mt-5 text-center text-[12px] font-medium text-[#64748B]">
                24/7 Available · Response within 2 hours
              </p>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}