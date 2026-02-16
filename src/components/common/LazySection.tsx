import React, { Suspense, ReactNode, memo } from 'react';
import { useLazyLoad } from '@/hooks/useLazyLoad';
import { Skeleton } from '@/components/ui/skeleton';

interface LazySectionProps {
  children: ReactNode;
  fallback?: ReactNode;
  minHeight?: string;
  className?: string;
  rootMargin?: string;
}

const DefaultFallback = ({ minHeight }: { minHeight: string }) => (
  <div style={{ minHeight }}>
    <Skeleton className="h-6 w-36 mb-4" />
    <div className="grid grid-cols-2 gap-4">
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-40 w-full rounded-xl" />
    </div>
  </div>
);

const LazySection: React.FC<LazySectionProps> = memo(({
  children,
  fallback,
  minHeight = '200px',
  className = '',
  rootMargin = '200px',
}) => {
  const [ref, isVisible] = useLazyLoad<HTMLDivElement>({ 
    rootMargin,
    triggerOnce: true 
  });

  return (
    <div ref={ref} className={className} style={{ minHeight: isVisible ? 'auto' : minHeight }}>
      {isVisible ? (
        <Suspense fallback={fallback || <DefaultFallback minHeight={minHeight} />}>
          {children}
        </Suspense>
      ) : (
        fallback || <DefaultFallback minHeight={minHeight} />
      )}
    </div>
  );
});

LazySection.displayName = 'LazySection';

export default LazySection;
