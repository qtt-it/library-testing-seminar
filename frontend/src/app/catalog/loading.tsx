export default function CatalogLoading() {
  return (
    <main
      className="mx-auto max-w-6xl px-5 py-10 sm:py-14"
      aria-busy="true"
      aria-label="Loading catalogue"
    >
      <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
      <div className="mt-3 h-5 w-96 max-w-full animate-pulse rounded-lg bg-muted" />
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="h-72 animate-pulse rounded-3xl border border-border/60 bg-muted"
          />
        ))}
      </div>
    </main>
  );
}
