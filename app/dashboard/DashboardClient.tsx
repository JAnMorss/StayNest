"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  FiArrowUpRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiCompass,
  FiHeart,
  FiHome,
  FiMapPin,
  FiPlus,
  FiShield,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";
import { listListings } from "@/server/api/listings/listing";
import type {
  HostReservation,
  Trip,
} from "@/server/api/listings/listing";
import {
  listingPageResponseSchema,
  type ListingResponse,
} from "@/server/schemas/listings/listing";
import { useFavoriteListings, useMyProperties } from "@/app/hooks/useListing";
import { useCurrentUser } from "@/app/hooks/useUser";
import { useHostReservations, useTrips } from "@/app/hooks/useTrips";
import useLoginModal from "@/app/hooks/useLoginModal";
import Container from "@/app/components/Container";
import EmptyState from "@/app/components/EmptyState";

type AdminOverview = {
  listingCount: number;
  hostCount: number;
  reservations: HostReservation[];
};

function isCancelled(status: string) {
  return /cancel|reject|declin/i.test(status);
}

async function getAdminOverview(): Promise<AdminOverview> {
  const listings: ListingResponse[] = [];
  let page = 1;
  let totalCount = 0;
  let pageSize = 0;

  while (true) {
    const response = listingPageResponseSchema.parse(
      await listListings<unknown>({ Page: page, PageSize: 100 }),
    );
    listings.push(...response.data.items);
    totalCount = response.data.totalCount;
    pageSize = response.data.pageSize;

    if (response.data.items.length === 0) {
      break;
    }

    if (pageSize <= 0) {
      throw new Error("Listing response page size must be greater than zero.");
    }

    if (page >= Math.ceil(totalCount / pageSize)) {
      break;
    }

    page += 1;
  }

  const reservations = listings.flatMap((listing) =>
    (listing.reservations ?? []).map((reservation) => ({
      ...reservation,
      listing,
    })),
  );
  const hostIds = new Set(
    listings
      .map((listing) => listing.userId || listing.createdBy)
      .filter((userId): userId is string => Boolean(userId)),
  );

  return {
    listingCount: totalCount,
    hostCount: hostIds.size,
    reservations: reservations.sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime(),
    ),
  };
}

export default function DashboardClient() {
  const user = useCurrentUser();
  const loginModal = useLoginModal();
  const userId = user.data?.data.id;
  const isAdmin = user.data?.data.role.trim().toLowerCase() === "admin";
  const trips = useTrips(isAdmin ? undefined : userId);
  const favorites = useFavoriteListings(Boolean(userId) && !isAdmin);
  const properties = useMyProperties(isAdmin ? undefined : userId);
  const hostReservations = useHostReservations(isAdmin ? undefined : userId);
  const adminOverview = useQuery({
    queryKey: ["admin-dashboard-overview"],
    queryFn: getAdminOverview,
    enabled: isAdmin,
  });

  if (user.isPending) {
    return <DashboardLoading />;
  }

  if (user.error) {
    return (
      <EmptyState
        title="Unable to load your account"
        subtitle={user.error.message}
      />
    );
  }

  if (!user.data) {
    return (
      <Container>
        <div className="mx-auto mt-10 max-w-xl rounded-3xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <FiHome size={24} />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-neutral-900">
            Your StayNest, at a glance
          </h1>
          <p className="mt-2 text-sm leading-6 text-neutral-500">
            Sign in to see your trips, saved stays, and hosting activity in one place.
          </p>
          <button
            type="button"
            onClick={loginModal.onOpen}
            className="mt-6 rounded-full bg-rose-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-rose-600"
          >
            Log in to continue
          </button>
        </div>
      </Container>
    );
  }

  return isAdmin ? (
    <AdminDashboard
      firstName={user.data.data.firstName}
      overview={adminOverview.data}
      isLoading={adminOverview.isPending}
      error={adminOverview.error}
    />
  ) : (
    <GuestDashboard
      firstName={user.data.data.firstName}
      trips={trips.data}
      favoriteCount={favorites.data?.length ?? 0}
      propertyCount={properties.data?.length ?? 0}
      hostReservationCount={hostReservations.data?.length ?? 0}
      isLoading={
        trips.isPending ||
        favorites.isPending ||
        properties.isPending ||
        hostReservations.isPending
      }
      error={
        trips.error ??
        favorites.error ??
        properties.error ??
        hostReservations.error
      }
    />
  );
}

function AdminDashboard({
  firstName,
  overview,
  isLoading,
  error,
}: {
  firstName: string;
  overview?: AdminOverview;
  isLoading: boolean;
  error: Error | null;
}) {
  const activeReservations =
    overview?.reservations.filter(
      (reservation) => !isCancelled(reservation.status),
    ) ?? [];
  const totalBookingVolume = activeReservations.reduce(
    (total, reservation) => total + reservation.totalPrice,
    0,
  );

  return (
    <DashboardShell>
      <DashboardHeader
        eyebrow="ADMIN DASHBOARD"
        title={`Good to see you, ${firstName}`}
        subtitle="Here’s what’s happening across StayNest today."
        badge={<FiShield size={14} />}
        badgeLabel="Administrator"
      />
      {error && <ErrorNotice message={error.message} />}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={<FiHome />}
          label="Total stays"
          value={isLoading || error ? "—" : formatCount(overview?.listingCount ?? 0)}
          note="Published listings"
          tone="rose"
        />
        <MetricCard
          icon={<FiUsers />}
          label="Active hosts"
          value={isLoading || error ? "—" : formatCount(overview?.hostCount ?? 0)}
          note="Hosts with a listing"
          tone="violet"
        />
        <MetricCard
          icon={<FiCalendar />}
          label="Guest bookings"
          value={isLoading || error ? "—" : formatCount(activeReservations.length)}
          note="Not cancelled or declined"
          tone="blue"
        />
        <MetricCard
          icon={<FiTrendingUp />}
          label="Booking volume"
          value={isLoading || error ? "—" : formatCurrency(totalBookingVolume)}
          note="Total value of active bookings"
          tone="green"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <SectionHeading
            icon={<FiClock />}
            title="Recent bookings"
            subtitle="Latest guest activity across listed stays"
          />
          {isLoading ? (
            <LoadingRows />
          ) : error ? (
            <p className="mt-6 rounded-2xl bg-neutral-50 px-4 py-6 text-center text-sm text-neutral-500">
              Recent bookings are unavailable right now.
            </p>
          ) : overview?.reservations.length ? (
            <div className="mt-5 divide-y divide-neutral-100">
              {overview.reservations.slice(0, 5).map((reservation) => (
                <div
                  key={reservation.id}
                  className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-neutral-800">
                      {reservation.listing.title || "Untitled stay"}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {formatDate(reservation.createdAt)}
                      <span className="px-1.5">·</span>
                      {formatCurrency(reservation.totalPrice)}
                    </p>
                  </div>
                  <StatusPill status={reservation.status} />
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-2xl bg-neutral-50 px-4 py-6 text-center text-sm text-neutral-500">
              Booking activity will appear here when guests reserve a stay.
            </p>
          )}
        </section>

        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <SectionHeading
            icon={<FiCompass />}
            title="Platform snapshot"
            subtitle="A quick look at the stays guests can discover"
          />
          <div className="mt-5 space-y-3">
            {isLoading ? (
              <LoadingRows count={3} />
            ) : (
              [...(overview?.reservations ?? [])]
                .reduce<Array<{ listing: ListingResponse; count: number }>>(
                  (topStays, reservation) => {
                    if (isCancelled(reservation.status)) return topStays;
                    const match = topStays.find(
                      (stay) => stay.listing.id === reservation.listing.id,
                    );
                    if (match) {
                      match.count += 1;
                    } else {
                      topStays.push({ listing: reservation.listing, count: 1 });
                    }
                    return topStays;
                  },
                  [],
                )
                .sort((first, second) => second.count - first.count)
                .slice(0, 3)
                .map(({ listing, count }) => (
                  <div
                    key={listing.id}
                    className="flex items-center gap-3 rounded-2xl bg-neutral-50 p-3"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-rose-500 shadow-sm">
                      <FiMapPin />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-neutral-800">
                        {listing.title || "Untitled stay"}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-neutral-500">
                        {listing.locationValue || listing.location || "Location not set"}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-neutral-500">
                      {count} {count === 1 ? "booking" : "bookings"}
                    </span>
                  </div>
                ))
            )}
            {!isLoading &&
              !error &&
              overview?.reservations.filter(
                (reservation) => !isCancelled(reservation.status),
              ).length === 0 && (
                <p className="rounded-2xl bg-neutral-50 px-4 py-6 text-center text-sm text-neutral-500">
                  Your most-booked stays will show up here.
                </p>
              )}
          </div>
          <div className="mt-6 rounded-2xl bg-rose-50 p-4">
            <div className="flex gap-3">
              <FiCheckCircle className="mt-0.5 shrink-0 text-rose-500" />
              <p className="text-xs leading-5 text-neutral-600">
                Platform metrics are based on published listings and their booking records.
              </p>
            </div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}

function GuestDashboard({
  firstName,
  trips,
  favoriteCount,
  propertyCount,
  hostReservationCount,
  isLoading,
  error,
}: {
  firstName: string;
  trips?: Trip[];
  favoriteCount: number;
  propertyCount: number;
  hostReservationCount: number;
  isLoading: boolean;
  error: Error | null;
}) {
  const upcomingTrips =
    trips?.filter(
      (trip) =>
        !isCancelled(trip.status) &&
        new Date(trip.endDate).getTime() >= Date.now(),
    ) ?? [];

  return (
    <DashboardShell>
      <DashboardHeader
        eyebrow="YOUR DASHBOARD"
        title={`Welcome back, ${firstName}`}
        subtitle="Your next adventure and hosting activity, all in one place."
        badge={<FiHome size={14} />}
        badgeLabel="Member account"
      />
      {error && <ErrorNotice message={error.message} />}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={<FiCalendar />}
          label="Upcoming trips"
          value={isLoading || error ? "—" : formatCount(upcomingTrips.length)}
          note="Your next getaways"
          tone="rose"
        />
        <MetricCard
          icon={<FiHeart />}
          label="Saved stays"
          value={isLoading || error ? "—" : formatCount(favoriteCount)}
          note="Places you’ve favorited"
          tone="violet"
        />
        <MetricCard
          icon={<FiHome />}
          label="Your properties"
          value={isLoading || error ? "—" : formatCount(propertyCount)}
          note="Stays you’re hosting"
          tone="blue"
        />
        <MetricCard
          icon={<FiUsers />}
          label="Guest bookings"
          value={isLoading || error ? "—" : formatCount(hostReservationCount)}
          note="Reservations on your stays"
          tone="green"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <SectionHeading
            icon={<FiCompass />}
            title="Your next adventures"
            subtitle="Upcoming trips you’ve reserved"
            action={
              <DashboardLink href="/trips" label="All trips" />
            }
          />
          {isLoading ? (
            <LoadingRows />
          ) : error ? (
            <p className="mt-6 rounded-2xl bg-neutral-50 px-4 py-6 text-center text-sm text-neutral-500">
              Upcoming trips are unavailable right now.
            </p>
          ) : upcomingTrips.length ? (
            <div className="mt-5 divide-y divide-neutral-100">
              {upcomingTrips.slice(0, 4).map((trip) => (
                <div
                  key={trip.id}
                  className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-neutral-800">
                      {trip.listing.title || "Untitled stay"}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
                      <span className="px-1.5">·</span>
                      {trip.listing.locationValue ||
                        trip.listing.location ||
                        "Location not set"}
                    </p>
                  </div>
                  <StatusPill status={trip.status} />
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl bg-neutral-50 px-5 py-7 text-center">
              <p className="text-sm font-semibold text-neutral-800">
                No upcoming trips just yet
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                Find a place you love and start planning.
              </p>
              <Link
                href="/"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-600"
              >
                Explore stays <FiArrowUpRight />
              </Link>
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <SectionHeading
            icon={<FiPlus />}
            title="Quick links"
            subtitle="Pick up where you left off"
          />
          <div className="mt-5 space-y-3">
            <QuickLink
              href="/"
              icon={<FiCompass />}
              title="Explore stays"
              subtitle="Find your next getaway"
            />
            <QuickLink
              href="/favorites"
              icon={<FiHeart />}
              title="Saved favorites"
              subtitle="Revisit places you love"
            />
            <QuickLink
              href="/properties"
              icon={<FiHome />}
              title="Manage properties"
              subtitle="Update your hosted stays"
            />
            <QuickLink
              href="/reservations"
              icon={<FiCalendar />}
              title="Guest reservations"
              subtitle="See bookings on your stays"
            />
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}

function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <Container>
      <main className="mx-auto max-w-7xl pb-12">{children}</main>
    </Container>
  );
}

function DashboardHeader({
  eyebrow,
  title,
  subtitle,
  badge,
  badgeLabel,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  badge: React.ReactNode;
  badgeLabel: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-500 via-rose-500 to-orange-400 px-6 py-8 text-white shadow-lg shadow-rose-200/50 sm:px-10 sm:py-10">
      <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[40px] border-white/10" />
      <div className="pointer-events-none absolute -bottom-28 right-40 h-56 w-56 rounded-full bg-white/10" />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-white/75">
            {eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/85 sm:text-base">
            {subtitle}
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-2 text-xs font-semibold backdrop-blur-sm">
          {badge}
          {badgeLabel}
        </span>
      </div>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  note,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note: string;
  tone: "rose" | "violet" | "blue" | "green";
}) {
  const tones = {
    rose: "bg-rose-50 text-rose-500",
    violet: "bg-violet-50 text-violet-500",
    blue: "bg-sky-50 text-sky-600",
    green: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-neutral-500">{label}</span>
        <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${tones[tone]}`}>
          {icon}
        </span>
      </div>
      <p className="mt-5 text-3xl font-bold tracking-tight text-neutral-900">
        {value}
      </p>
      <p className="mt-1 text-xs text-neutral-500">{note}</p>
    </div>
  );
}

function SectionHeading({
  icon,
  title,
  subtitle,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex gap-3">
        <span className="mt-0.5 text-rose-500">{icon}</span>
        <div>
          <h2 className="text-base font-bold text-neutral-900">{title}</h2>
          <p className="mt-1 text-xs text-neutral-500">{subtitle}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

function DashboardLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="shrink-0 text-xs font-semibold text-rose-500 transition hover:text-rose-600"
    >
      {label}
    </Link>
  );
}

function QuickLink({
  href,
  icon,
  title,
  subtitle,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-2xl border border-neutral-100 p-3 transition hover:border-rose-100 hover:bg-rose-50/60"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-50 text-neutral-600 transition group-hover:bg-white group-hover:text-rose-500">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-neutral-800">
          {title}
        </span>
        <span className="mt-0.5 block truncate text-xs text-neutral-500">
          {subtitle}
        </span>
      </span>
      <FiArrowUpRight className="shrink-0 text-neutral-400 transition group-hover:text-rose-500" />
    </Link>
  );
}

function StatusPill({ status }: { status: string }) {
  const cancelled = isCancelled(status);
  const normalized = status.trim();

  return (
    <span
      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
        cancelled
          ? "bg-neutral-100 text-neutral-500"
          : "bg-emerald-50 text-emerald-700"
      }`}
    >
      {normalized || "Pending"}
    </span>
  );
}

function LoadingRows({ count = 4 }: { count?: number }) {
  return (
    <div className="mt-5 space-y-4" role="status" aria-label="Loading dashboard data">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex items-center gap-3">
          <span className="staynest-skeleton h-10 w-10 rounded-xl" />
          <span className="flex-1">
            <span className="staynest-skeleton block h-3 w-2/3 rounded" />
            <span className="staynest-skeleton mt-2 block h-3 w-1/3 rounded" />
          </span>
        </div>
      ))}
    </div>
  );
}

function ErrorNotice({ message }: { message: string }) {
  return (
    <div
      className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      role="alert"
    >
      Some dashboard data could not be loaded: {message}
    </div>
  );
}

function DashboardLoading() {
  return (
    <Container>
      <div className="mx-auto mt-10 max-w-7xl" role="status">
        <div className="staynest-skeleton h-52 rounded-3xl" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="staynest-skeleton h-36 rounded-3xl" />
          ))}
        </div>
      </div>
    </Container>
  );
}

function formatCount(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(date);
}
