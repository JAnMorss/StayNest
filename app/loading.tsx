import Container from "./components/Container";
import ListingCardSkeleton from "./components/listings/ListingCardSkeleton";

export default function Loading() {
  return (
    <Container>
      <div
        className="
          grid
          grid-cols-1
          gap-8
          pt-24
          sm:grid-cols-2
          md:grid-cols-3
          lg:grid-cols-4
          xl:grid-cols-5
          2xl:grid-cols-6
        "
        role="status"
        aria-label="Loading listings"
      >
        {Array.from({ length: 12 }, (_, index) => (
          <ListingCardSkeleton key={index} />
        ))}
      </div>
    </Container>
  );
}