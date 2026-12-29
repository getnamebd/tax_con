"use client";

import React, { useEffect, useState } from "react";
import { Award, ClipboardCheck, Users, TrendingUp } from "lucide-react";
import { listPublicMetaData } from "@/src/services/metaDataService";

interface StatConfig {
  key: string;
  label: string;
  fallbackValue: string;
  Icon: typeof Award;
}

const STAT_CONFIGS: StatConfig[] = [
  {
    key: "years of experience",
    label: "Years of Experience",
    fallbackValue: "10+",
    Icon: Award,
  },
  {
    key: "projects completed",
    label: "Projects Completed",
    fallbackValue: "500+",
    Icon: ClipboardCheck,
  },
  {
    key: "satisfied clients",
    label: "Satisfied Clients",
    fallbackValue: "350+",
    Icon: Users,
  },
  {
    key: "industries served",
    label: "Industries Served",
    fallbackValue: "25+",
    Icon: TrendingUp,
  },
];

export default function StatsBar() {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(STAT_CONFIGS.map((cfg) => [cfg.key, cfg.fallbackValue]))
  );

  useEffect(() => {
    let active = true;

    async function loadStats() {
      try {
        const items = await listPublicMetaData();
        if (!active || !items.length) return;

        const metaMap = new Map(
          items.map((item) => [
            item.meta_name.trim().toLowerCase(),
            item.meta_txt.trim(),
          ])
        );

        setValues((prev) => {
          const next = { ...prev };
          for (const cfg of STAT_CONFIGS) {
            const val = metaMap.get(cfg.key);
            if (val) next[cfg.key] = val;
          }
          return next;
        });
      } catch {
      }
    }

    loadStats();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bg-[#033163] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-white/20">
          {STAT_CONFIGS.map(({ key, label, Icon }) => (
            <div
              key={key}
              className="flex items-center justify-center gap-3.5 px-4"
            >
              <Icon className="w-9 h-9 text-[#FFD43B] stroke-[1.75] shrink-0" />
              <div className="leading-tight">
                <div className="text-2xl font-extrabold tabular-nums">
                  {values[key]}
                </div>
                <div className="text-xs text-slate-200 font-medium">
                  {label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}