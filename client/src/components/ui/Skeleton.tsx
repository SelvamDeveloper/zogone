import './Skeleton.css';

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`zg-skeleton ${className}`.trim()} aria-hidden="true" />;
}

export function ProductGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="zg-product-grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="zg-skeleton-card">
          <Skeleton className="zg-skeleton--media" />
          <Skeleton className="zg-skeleton--line" />
          <Skeleton className="zg-skeleton--line zg-skeleton--short" />
        </div>
      ))}
    </div>
  );
}
