"use client";

import useSearchModal from "@/app/hooks/useSearchModal";
import { FiArrowUpRight, FiMapPin } from "react-icons/fi";

export default function DiscoveryBanner() {
  const onOpenSearch = useSearchModal((state) => state.onOpen);

  return (
    <section
      aria-labelledby="discovery-banner-title"
      className="
        relative
        isolate
        flex
        min-h-75
        items-center
        overflow-hidden
        rounded-[28px]
        bg-[#fff4ed]
        px-6
        py-10
        sm:px-10
        md:min-h-80
        md:px-14
      "
    >
      <div className="relative z-10 max-w-xl">
        <p className="inline-flex rounded-full bg-white/80 px-4 py-2 text-xs font-bold tracking-[0.16em] text-rose-500">
          A STAY THAT FEELS LIKE YOURS
        </p>
        <h1
          id="discovery-banner-title"
          className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-neutral-900 sm:text-5xl"
        >
          A little getaway goes a long way.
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
            shadow-sm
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

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-16 -top-24 hidden h-80 w-80 rounded-full border border-rose-200 md:block" />
        <div className="absolute right-12 top-10 hidden h-60 w-60 rounded-full bg-[#f7ded4] md:block" />
        <div className="absolute right-32 top-20 hidden h-28 w-28 items-center justify-center rounded-full bg-white text-rose-500 shadow-lg md:flex">
          <FiMapPin size={44} />
        </div>
        <div className="absolute bottom-8 right-14 hidden items-center gap-3 rounded-2xl bg-white/90 px-5 py-4 shadow-lg backdrop-blur md:flex">
          <span className="h-3 w-3 rounded-full bg-rose-400" />
          <div>
            <p className="text-[10px] font-bold tracking-[0.16em] text-neutral-400">
              YOUR NEXT CHAPTER
            </p>
            <p className="mt-1 text-sm font-semibold text-neutral-800">
              Somewhere special
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
