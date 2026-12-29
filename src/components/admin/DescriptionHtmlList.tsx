"use client";

import React from "react";
import { Check } from "lucide-react";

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

export default function DescriptionHtmlList({ html }: { html: string }) {
  if (!html?.trim()) return null;

  if (typeof window === "undefined") {
    return (
      <div
        className="text-xs text-slate-700 space-y-1.5"
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
      />
    );
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const listItems = Array.from(doc.querySelectorAll("li"));

  if (listItems.length === 0) {
    return (
      <div
        className="text-xs text-slate-700 space-y-1.5"
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
      />
    );
  }

  return (
    <ul className="space-y-1.5 text-xs">
      {listItems.map((li: HTMLLIElement, idx: number) => {
        const liColor = isSafeColor(
          li.getAttribute("data-color") || li.style.color
        );
        const span = li.querySelector("[style*='color'], [data-color]");
        const textColor =
          isSafeColor(
            span?.getAttribute("data-color") ||
              (span as HTMLElement | null)?.style?.color
          ) || liColor;

        const cleanHtml = sanitizeHtml(li.innerHTML);

        return (
          <li
            key={idx}
            className="flex items-start gap-2 text-slate-700"
            style={textColor ? { color: textColor } : undefined}
          >
            <Check
              className="w-3.5 h-3.5 mt-0.5 shrink-0"
              style={textColor ? { color: textColor } : undefined}
            />
            <span dangerouslySetInnerHTML={{ __html: cleanHtml }} />
          </li>
        );
      })}
    </ul>
  );
}