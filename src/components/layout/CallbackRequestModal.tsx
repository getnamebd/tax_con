"use client";

import React, { useEffect, useState } from "react";
import { PhoneCall, X, ChevronDown, Loader2, CheckCircle2 } from "lucide-react";
import { submitCallbackRequest } from "@/src/services/callbackService";

export interface CallbackRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultService?: string;
  services?: string[];
  timeOptions?: string[];
  onSuccess?: () => void;
}

const DEFAULT_SERVICES = [
  "Share Transfer",
  "Company Registration",
  "Tax Consultancy",
  "Accounting & Bookkeeping",
  "Payroll Management",
  "Audit & Assurance",
];

const DEFAULT_TIMES = [
  "Any time",
  "Morning (9:00 AM - 12:00 PM)",
  "Afternoon (12:00 PM - 4:00 PM)",
  "Evening (4:00 PM - 8:00 PM)",
];

export default function CallbackRequestModal({
  isOpen,
  onClose,
  defaultService,
  services = DEFAULT_SERVICES,
  timeOptions = DEFAULT_TIMES,
  onSuccess,
}: CallbackRequestModalProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState(defaultService || services[0] || "");
  const [preferredTime, setPreferredTime] = useState(timeOptions[0] || "Any time");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (defaultService) {
      setService(defaultService);
    }
  }, [defaultService]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetForm = () => {
    setFullName("");
    setPhone("");
    setEmail("");
    setService(defaultService || services[0] || "");
    setPreferredTime(timeOptions[0] || "Any time");
    setMessage("");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!fullName.trim() || !phone.trim()) {
      setError("Please enter your full name and phone number.");
      return;
    }

    setLoading(true);
    try {
      const res = await submitCallbackRequest({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        service,
        preferredTime: preferredTime || undefined,
        message: message.trim() || undefined,
      });

      setSuccessMessage(
        res?.message || "Thank you! We will call you back within 2 hours."
      );
      resetForm();
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="callback-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[540px] max-h-[92vh] overflow-y-auto rounded-[24px] bg-white px-5 py-6 sm:px-8 sm:py-7 shadow-2xl">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 sm:right-6 sm:top-6 rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header Icon */}
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#042c5c] text-white shadow-sm">
          <PhoneCall className="h-5 w-5" />
        </div>

        {/* Title & Subtitle */}
        <h2
          id="callback-modal-title"
          className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900"
        >
          Request a Call Back
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Leave your details and we'll call you back. Response within 2
          hours.
        </p>

        {/* Success State */}
        {successMessage ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <p className="mt-3 text-sm font-semibold text-emerald-900">
              {successMessage}
            </p>
            <button
              type="button"
              onClick={() => {
                setSuccessMessage("");
                onClose();
              }}
              className="mt-5 w-full rounded-full bg-[#042c5c] py-3 text-sm font-semibold text-white hover:bg-[#063a78] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            {/* Full Name */}
            <div>
              <label
                htmlFor="cb-fullName"
                className="mb-1.5 block text-xs sm:text-[13px] font-semibold text-slate-900"
              >
                Full Name
              </label>
              <input
                id="cb-fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#042c5c] focus:outline-none focus:ring-2 focus:ring-[#042c5c]/15"
              />
            </div>

            {/* Phone & Email (2 columns on sm+, stacked on mobile) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cb-phone"
                  className="mb-1.5 block text-xs sm:text-[13px] font-semibold text-slate-900"
                >
                  Phone Number
                </label>
                <input
                  id="cb-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 3XX XXXXXXX"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#042c5c] focus:outline-none focus:ring-2 focus:ring-[#042c5c]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="cb-email"
                  className="mb-1.5 block text-xs sm:text-[13px] font-semibold text-slate-900"
                >
                  Email Address{" "}
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="cb-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#042c5c] focus:outline-none focus:ring-2 focus:ring-[#042c5c]/15"
                />
              </div>
            </div>

            {/* Service Required */}
            <div>
              <label
                htmlFor="cb-service"
                className="mb-1.5 block text-xs sm:text-[13px] font-semibold text-slate-900"
              >
                Service Required
              </label>
              <div className="relative">
                <select
                  id="cb-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 focus:border-[#042c5c] focus:outline-none focus:ring-2 focus:ring-[#042c5c]/15"
                >
                  {services.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            {/* Preferred Contact Time */}
            <div>
              <label
                htmlFor="cb-time"
                className="mb-1.5 block text-xs sm:text-[13px] font-semibold text-slate-900"
              >
                Preferred Contact Time{" "}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <div className="relative">
                <select
                  id="cb-time"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 focus:border-[#042c5c] focus:outline-none focus:ring-2 focus:ring-[#042c5c]/15"
                >
                  {timeOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            {/* Message */}
            <div>
              <label
                htmlFor="cb-message"
                className="mb-1.5 block text-xs sm:text-[13px] font-semibold text-slate-900"
              >
                Message{" "}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                id="cb-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#042c5c] focus:outline-none focus:ring-2 focus:ring-[#042c5c]/15"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#042c5c] py-3.5 text-sm sm:text-[15px] font-semibold text-white shadow-lg shadow-[#042c5c]/25 hover:bg-[#063a78] disabled:opacity-65 transition-colors cursor-pointer"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Sending Request..." : "Request a Call Back"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}