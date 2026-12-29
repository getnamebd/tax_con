"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  listPublicSliders,
  resolveSliderImageUrl,
} from "@/src/services/sliderService";


export default function HeroSection() {

  const [apiSlides, setApiSlides] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadSliders() {
      setLoading(true);
      try {
        const items = await listPublicSliders();
        if (!active) return;

        const urls = items
          .map((item) => item.image_url || item.imageUrl)
          .filter(Boolean)
          .map((url) => resolveSliderImageUrl(url));

        setApiSlides(urls);
      } catch {
        if (!active) return;
        setApiSlides([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSliders();
    return () => {
      active = false;
    };
  }, []);

  const slides = apiSlides.length > 0 ? apiSlides : [];

  useEffect(() => {
    if (currentIndex >= slides.length) {
      setCurrentIndex(0);
    }
  }, [slides.length, currentIndex]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const prevSlide = () => {
    if (slides.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    if (slides.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      id="home"
      className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-5"
    >
      {/* Single Full-Width Rounded Slider Container */}
      <div className="relative w-full h-[180px] sm:h-[260px] md:h-[320px] lg:h-[380px] xl:h-[420px] rounded-xl sm:rounded-2xl overflow-hidden bg-[#ffe4e6] shadow-sm group">
        {loading && slides.length === 0 ? (
          <div className="h-full w-full animate-pulse bg-slate-200/80" />
        ) : slides.length === 0 ? (
          <div className="flex h-full w-full items-center justify-center text-sm font-medium text-slate-500">
            No active banners available.
          </div>
        ) : (
          <>
            {/* Slides Track */}
            <div
              className="flex h-full w-full transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {slides.map((imgUrl, idx) => (
                <img
                  key={`slide-${imgUrl}-${idx}`}
                  src={imgUrl}
                  alt={`Banner Slide ${idx + 1}`}
                  className="h-full w-full shrink-0 object-cover object-center"
                />
              ))}
            </div>

            {/* Left Arrow (<) */}
            {slides.length > 1 && (
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-black/35 hover:bg-black/55 text-white flex items-center justify-center transition backdrop-blur-[1px] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              </button>
            )}

            {/* Right Arrow (>) */}
            {slides.length > 1 && (
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-black/35 hover:bg-black/55 text-white flex items-center justify-center transition backdrop-blur-[1px] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              </button>
            )}

            {slides.length > 1 && (
              <div className="sm:hidden absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === currentIndex
                        ? "w-4 bg-white"
                        : "w-1.5 bg-white/60 hover:bg-white"
                    }`}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}