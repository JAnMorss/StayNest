"use client";

import useSearchModal from "@/app/hooks/useSearchModal";
import Image from "next/image";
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
        min-h-[420px]
        items-center
        overflow-hidden
        rounded-[32px]
        bg-neutral-900
        px-6
        py-12
        shadow-xl
        sm:px-10
        md:min-h-[460px]
        md:px-14
      "
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <Image
          src="/images/Sunset_mountain_landscape.jpg"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover object-[center_58%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/85 via-neutral-950/50 to-neutral-950/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/45 via-transparent to-transparent" />
      </div>

      <div className="relative z-10 max-w-2xl py-8">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold tracking-[0.16em] text-white backdrop-blur-md">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-300" />
          YOUR NEXT ESCAPE STARTS HERE
        </p>
        <h1
          id="discovery-banner-title"
          className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl"
        >
          A little getaway
          <br className="hidden sm:block" /> goes a long way.
        </h1>
        <p className="mt-5 max-w-lg text-base leading-7 text-white/80 sm:text-lg">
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
            bg-white
            px-6
            py-3.5
            font-semibold
            text-neutral-900
            shadow-lg
            transition
            hover:bg-amber-100
            focus-visible:outline
            focus-visible:outline-offset-2
            focus-visible:outline-white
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
        className="absolute bottom-8 right-8 z-10 hidden items-center gap-3 rounded-2xl border border-white/25 bg-neutral-950/25 px-5 py-4 text-white shadow-lg backdrop-blur-md md:flex"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-amber-200">
          <FiMapPin size={22} />
        </span>
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-white/65">
            TAKE THE SCENIC ROUTE
          </p>
          <p className="mt-1 text-sm font-semibold">Find your somewhere</p>
        </div>
      </div>
    </section>
  );
}
