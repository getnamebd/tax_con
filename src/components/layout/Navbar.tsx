"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Phone, Mail, Menu, X, PhoneCall } from "lucide-react";
import Image from "next/image";
import { NavLinkItem, SiteContact } from "@/src/types/home";
import { listPublicMetaData } from "@/src/services/metaDataService";
import CallbackRequestModal from "@/src/components/layout/CallbackRequestModal";

interface NavbarProps {
  links: NavLinkItem[];
  contact: SiteContact;
}

export default function Navbar({ links, contact }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [callbackOpen, setCallbackOpen] = useState(false);

  const [phone, setPhone] = useState(contact.phone);
  const [email, setEmail] = useState(contact.email);

  useEffect(() => {
    setPhone(contact.phone);
    setEmail(contact.email);
  }, [contact.phone, contact.email]);

  useEffect(() => {
    let active = true;

    async function loadMetaContact() {
      try {
        const items = await listPublicMetaData();
        if (!active || !items.length) return;

        const map = new Map(
          items.map((item) => [item.meta_name.trim().toLowerCase(), item.meta_txt.trim()])
        );

        const metaPhone =
          map.get("whatsapp number") ||
          map.get("whatsapp") ||
          map.get("phone number");
        const metaEmail =
          map.get("email address") || map.get("email");

        if (metaPhone) setPhone(metaPhone);
        if (metaEmail) setEmail(metaEmail);
      } catch {
        // Fallback to props contact if meta-data API fails
      }
    }

    loadMetaContact();
    return () => {
      active = false;
    };
  }, []);

  const telHref = useMemo(() => {
    const cleaned = phone.replace(/[^\d+]/g, "");
    return `tel:${cleaned || phone}`;
  }, [phone]);

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18 gap-4">
            {/* Logo */}
            <a
              href="/"
              className="flex h-8 shrink-0 items-center gap-2 sm:h-10 md:h-11"
            >
              <Image
                src="/images/logo.png"
                alt="Firstserve Global"
                width={200}
                height={50}
                className="flex h-[80px] w-[240px] sm:w-[225px] sm:h-[75px] object-contain"
              />
            </a>

            {/* Desktop Navigation */}
            <nav className="hidden h-full xl:flex items-center gap-5">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className={`relative flex items-center h-full py-2 text-[12px] font-semibold transition-colors whitespace-nowrap ${
                    link.active
                      ? "text-[#0B63B6]"
                      : "text-slate-700 hover:text-[#0B63B6]"
                  }`}
                >
                  {link.label}
                  {link.active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#0B63B6] rounded-full" />
                  )}
                </a>
              ))}
            </nav>

            {/* Right Contact + CTA */}
            <div className="hidden xl:flex items-center gap-3 shrink-0">
              <div className="flex flex-col items-start text-[12px] text-[#033163] font-semibold leading-snug">
                <a
                  href={telHref}
                  className="flex items-center gap-1.5 hover:text-[#0B63B6]"
                >
                  <Phone className="w-3.5 h-3.5 fill-current" />
                  {phone}
                </a>
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-1.5 hover:text-[#0B63B6]"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {email}
                </a>
              </div>

              <button
                onClick={() => setCallbackOpen(true)}
                className="bg-[#FFD43B] hover:bg-[#FCC419] text-white font-bold text-[11px] tracking-wide px-4 py-2.5 rounded-[8px] shadow-sm transition-colors whitespace-nowrap"
                style={{ textShadow: "0 1px 1px rgba(0,0,0,0.12)" }}
              >
                GET STARTED / BOOK A CALL
              </button>


            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="xl:hidden p-2 rounded-md text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="xl:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-3 shadow-lg">
            <div className="flex flex-col space-y-2">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2 rounded-md text-sm font-semibold ${
                    link.active
                      ? "bg-blue-50 text-[#0B63B6]"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2 text-sm text-[#033163] font-medium">
              <a href={telHref} className="flex items-center gap-2">
                <Phone className="w-4 h-4" /> {phone}
              </a>
              <a href={`mailto:${email}`} className="flex items-center gap-2">
                <Mail className="w-4 h-4" /> {email}
              </a>

              <div className="pt-2 flex flex-col gap-2">
                <a
                  href="#contact"
                  onClick={() => setMobileOpen(false)}
                  className="block text-center bg-[#FFD43B] text-white font-bold text-xs py-2.5 rounded-full"
                >
                  GET STARTED / BOOK A CALL
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setCallbackOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 bg-[#042c5c] hover:bg-[#063a78] text-white font-semibold text-xs py-2.5 rounded-full cursor-pointer"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  Request a Call Back
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      <CallbackRequestModal
        isOpen={callbackOpen}
        onClose={() => setCallbackOpen(false)}
      />
    </>
  );
}