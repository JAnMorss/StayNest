"use client";

import { useEffect, useState } from "react";
import useSearchModal from "@/app/hooks/useSearchModal";
import Image from "next/image";
import { FiArrowUpRight, FiMapPin } from "react-icons/fi";

const headlineEndings = [
  "goes a long way.",
  "feels like yours.",
  "starts right here.",
];

export default function DiscoveryBanner() {
  const onOpenSearch = useSearchModal((state) => state.onOpen);
  const [endingIndex, setEndingIndex] = useState(0);
  const [visibleEnding, setVisibleEnding] = useState(headlineEndings[0]);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ending = headlineEndings[endingIndex];

    if (!isDeleting && visibleEnding === ending) {
      const timeoutId = window.setTimeout(() => setIsDeleting(true), 2000);
      return () => window.clearTimeout(timeoutId);
    }

    if (isDeleting && visibleEnding.length === 0) {
      const timeoutId = window.setTimeout(() => {
        setEndingIndex((currentIndex) => (currentIndex + 1) % headlineEndings.length);
        setIsDeleting(false);
      }, 250);
      return () => window.clearTimeout(timeoutId);
    }

    const timeoutId = window.setTimeout(() => {
      setVisibleEnding((currentEnding) =>
        isDeleting
          ? currentEnding.slice(0, -1)
          : ending.slice(0, currentEnding.length + 1),
      );
    }, isDeleting ? 36 : 72);

    return () => window.clearTimeout(timeoutId);
  }, [endingIndex, isDeleting, visibleEnding]);

  return (
    <section
      aria-labelledby="discovery-banner-title"
      className="
        grid
        grid-cols-1
        overflow-hidden
        rounded-4xl
        bg-[#fff8f4]
        shadow-xl
        md:grid-cols-2
      "
    >
      <div className="flex flex-col items-start justify-center px-7 py-10 sm:px-10 sm:py-12 md:px-12 lg:px-14">
        <p className="inline-flex items-center gap-2 rounded-full bg-rose-100/80 px-4 py-2 text-xs font-bold tracking-[0.14em] text-rose-600">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-rose-500" />
          FIND YOUR CHANGE OF PACE
        </p>
        <h1
          id="discovery-banner-title"
          aria-label="A little getaway goes a long way."
          className="mt-5 max-w-lg text-4xl font-semibold leading-[1.08] tracking-tight text-neutral-900 sm:text-5xl"
        >
          <span aria-hidden="true">A little getaway</span>
          <span aria-hidden="true" className="block min-h-[1.08em]">
            {visibleEnding}
            <span className="discovery-cursor ml-1 inline-block h-[0.85em] w-0.5 translate-y-0.5 bg-rose-500" />
          </span>
        </h1>
        <p className="mt-4 max-w-md text-base leading-7 text-neutral-600 sm:text-lg">
          Find a place to slow down, recharge, and make your next trip feel special.
        </p>
        <button
          type="button"
          onClick={onOpenSearch}
          className="
            group
            mt-6
            inline-flex
            items-center
            gap-3
            rounded-full
            bg-rose-500
            px-6
            py-3
            font-semibold
            text-white
            shadow-md
            transition
            hover:bg-rose-600
            focus-visible:outline
            focus-visible:outline-offset-2
            focus-visible:outline-rose-600
          "
        >
          Explore stays
          <FiArrowUpRight
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </button>
      </div>

      <div
        aria-hidden="true"
        className="relative min-h-[230px] overflow-hidden sm:min-h-[280px] md:min-h-[360px]"
      >
        <Image
          src="/images/Sunset_mountain_landscape.jpg"
          alt=""
          fill
          preload
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover object-[center_55%]"
        />
        <div className="absolute bottom-5 right-5 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/90 px-4 py-3 text-neutral-900 shadow-lg backdrop-blur-md sm:bottom-6 sm:right-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
            <FiMapPin size={20} />
          </span>
          <div>
            <p className="text-[10px] font-bold tracking-[0.14em] text-neutral-500">
              TAKE THE SCENIC ROUTE
            </p>
            <p className="mt-1 text-sm font-semibold">Find your somewhere</p>
          </div>
        </div>
      </div>
    </section>
  );
}
