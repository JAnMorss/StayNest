export default function ListingCardSkeleton() {
  return (
    <div className="col-span-1" aria-hidden="true">
      <div className="flex w-full flex-col gap-2">
        <div className="staynest-skeleton aspect-square w-full rounded-xl" />
        <div className="staynest-skeleton h-6 w-3/4 rounded-md" />
        <div className="staynest-skeleton h-5 w-1/2 rounded-md" />
        <div className="staynest-skeleton h-5 w-1/4 rounded-md" />
      </div>
    </div>
  );
}
