export default function Loading() {
  return (
    <div className="page-stack" aria-label="Loading your wishlist">
      <div className="loading-title">
        <span className="skeleton skeleton-kicker" />
        <span className="skeleton skeleton-heading" />
        <span className="skeleton skeleton-subtitle" />
      </div>
      <span className="skeleton skeleton-hero" />
      <div className="summary-grid summary-grid-two">
        <span className="skeleton skeleton-summary" />
        <span className="skeleton skeleton-summary" />
      </div>
      <span className="skeleton skeleton-panel" />
    </div>
  );
}
