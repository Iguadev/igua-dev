import { Skeleton } from './ui/skeleton';

export function CollectionSkeleton({
  kind,
  label,
}: {
  kind: 'event' | 'program' | 'project';
  label: string;
}) {
  const cards = {
    event: (
      <>
        <div className="event-art">
          <Skeleton className="size-11" />
          <Skeleton className="h-8 w-20" />
        </div>
        <div className="event-card-body">
          <Skeleton className="mb-4 h-7 w-32" />
          <Skeleton className="mb-4 h-7 w-4/5" />
          <Skeleton className="mb-2 h-5 w-3/5" />
          <Skeleton className="mb-2 h-5 w-1/2" />
          <Skeleton className="mt-4 h-5 w-28" />
        </div>
      </>
    ),
    program: (
      <>
        <div className="program-top">
          <Skeleton className="size-14 rounded-xl" />
          <Skeleton className="h-8 w-28" />
        </div>
        <Skeleton className="mb-4 h-8 w-3/4" />
        <Skeleton className="mb-2 h-5 w-2/3" />
        <Skeleton className="mb-6 h-5 w-1/2" />
      </>
    ),
    project: (
      <>
        <Skeleton className="mb-6 size-[30px]" />
        <Skeleton className="mb-4 h-7 w-3/4" />
        <Skeleton className="mb-2 h-5 w-full" />
        <Skeleton className="mb-2 h-5 w-4/5" />
        <Skeleton className="mt-4 h-5 w-32" />
      </>
    ),
  };

  return (
    <div
      className={`${kind}-grid collection-skeleton`}
      role="group"
      aria-busy="true"
      aria-label={label}
    >
      {Array.from({ length: kind === 'program' ? 2 : 3 }, (_, index) => (
        <div key={index} className={`${kind}-card card-skeleton`} aria-hidden="true">
          {cards[kind]}
        </div>
      ))}
    </div>
  );
}
