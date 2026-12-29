'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface FooterProps {
  developerUrl?: string;
}

export default function Footer({
  developerUrl = 'https://linkupoption.com',
}: FooterProps) {
  const [currentYear, setCurrentYear] = useState<number>(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="w-full border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-12">
        <div className="flex flex-col items-center justify-between gap-3 text-center text-sm text-slate-600 sm:flex-row sm:text-left">
          {/* Copyright Text */}
          <p className="font-medium">
            &copy; {currentYear}{' '}
            <span className="font-semibold text-[#0D131F]">
              Firstserve Global
            </span>
            . All rights reserved.
          </p>

          {/* Developer Credit */}
          <p className="text-slate-500">
            Developed by{' '}
            <Link
              href={developerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0F2C4C] underline-offset-4 transition-colors hover:text-[#138A42] hover:underline"
            >
              Link Up Option
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}