"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { LUCIDE_ICON_OPTIONS } from "@/src/data/lucideIcons";

interface IconPickerProps {
  value: string;
  onChange: (iconName: string) => void;
}

export default function IconPicker({ value, onChange }: IconPickerProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LUCIDE_ICON_OPTIONS;
    return LUCIDE_ICON_OPTIONS.filter((item) =>
      item.name.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/50">
      <div className="relative mb-2.5">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search from 30 icons..."
          className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-slate-400"
        />
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5 max-h-36 overflow-y-auto">
        {filtered.map(({ name, Icon }) => {
          const selected = value === name;
          return (
            <button
              key={name}
              type="button"
              title={name}
              onClick={() => onChange(name)}
              className={`flex flex-col items-center justify-center p-2 rounded-md border text-[10px] transition-colors cursor-pointer ${
                selected
                  ? "bg-[#0F172A] text-white border-[#0F172A]"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-4 h-4" />
            </button>
          );
        })}
      </div>
      <div className="mt-2 text-[11px] text-slate-500">
        Selected: <span className="font-medium text-slate-800">{value}</span>
      </div>
    </div>
  );
}