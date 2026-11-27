"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { createPortal } from "react-dom";
import { FiEye } from "react-icons/fi";
import ReportViewer from "@/components/ReportViewer";
import type { SampleReport } from "@/lib/reports";

// One sample report on the Sample Reports page: cover, details and "View" buttons
export default function ReportCard({ report }: { report: SampleReport }) {
  const [open, setOpen] = useState<number | null>(null); // index of the language being viewed
  const close = useCallback(() => setOpen(null), []);
  const pages = report.editions[0].pages;

  return (
    <article
      id={report.id}
      className="grid scroll-mt-28 overflow-hidden rounded-3xl border border-gray-200 transition-[box-shadow,border-color] duration-300 hover:border-gold/60 hover:shadow-xl max-sm:grid-cols-[104px_1fr] max-sm:rounded-2xl sm:grid-cols-[220px_1fr] md:grid-cols-[280px_1fr]"
    >
      <button
        type="button"
        onClick={() => setOpen(0)}
        className="group flex items-center justify-center bg-night p-8 max-sm:p-3"
        aria-label={`View ${report.name} sample report`}
      >
        <Image
          src={report.cover}
          alt={`${report.name} sample report cover`}
          width={480}
          height={679}
          className="w-36 max-sm:w-full rounded-sm shadow-2xl transition-transform duration-500 group-hover:-translate-y-1 group-hover:-rotate-3 md:w-44"
        />
      </button>

      <div className="p-8 max-sm:p-4">
        <h2 className="font-display text-4xl font-semibold text-ink max-sm:text-[1.4rem]">{report.name}</h2>
        <p className="mt-1 text-sm text-gray-500 max-sm:mt-0 max-sm:text-xs">{pages}-page sample report</p>
        <p className="mt-4 max-w-xl leading-relaxed text-gray-700 max-sm:mt-2 max-sm:text-[13.5px] max-sm:leading-snug">{report.description}</p>

        <div className="mt-6 flex flex-wrap gap-3 max-sm:mt-3 max-sm:gap-2">
          {report.editions.map((ed, i) => (
            <button
              key={ed.lang}
              type="button"
              onClick={() => setOpen(i)}
              className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-ink max-sm:gap-1.5 max-sm:px-3.5 max-sm:py-2 max-sm:text-xs transition-colors hover:bg-[#e39a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <FiEye aria-hidden />
              View sample{report.editions.length > 1 ? ` (${ed.label})` : ""}
            </button>
          ))}
        </div>
      </div>

      {open !== null &&
        createPortal(
          <ReportViewer report={report} langIndex={open} onLangChange={setOpen} onClose={close} />,
          document.body
        )}
    </article>
  );
}
