import type { CSSProperties, ReactNode } from 'react';
import compass from '../../../../../assets/sprites/quest-compass.png';
import PixelIcon from '../PixelIcon';
import RetroCard from '../RetroCard';
import '../../styles/retro-states.css';

const views = {
  map: { label: 'Loading campus map', Layout: MapSkeleton },
  eats: { label: 'Loading places', Layout: EatsSkeleton },
  profile: { label: 'Loading profile', Layout: ProfileSkeleton },
  leaderboard: { label: 'Loading leaderboard', Layout: LeaderboardSkeleton },
};

export type RetroView = keyof typeof views;

export type RetroSkeletonProps = { className?: string } & (
  | { view: RetroView }
  | { variant: 'card'; children: ReactNode }
  | { variant?: 'line' | 'badge' | 'avatar' | 'box'; style?: CSSProperties; children?: ReactNode }
);

export function RetroSkeleton(props: RetroSkeletonProps) {
  const { className = '' } = props;
  if ('view' in props) {
    const { label, Layout } = views[props.view];
    return (
      <div className={className}>
        {/* A busy subtree can defer live announcements until it disappears. */}
        <span className="sr-only" role="status">
          {label}
        </span>
        <div aria-busy="true">
          <Layout />
        </div>
      </div>
    );
  }

  if (props.variant === 'card') {
    return (
      <RetroCard aria-hidden="true" className={className}>
        {props.children}
      </RetroCard>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`retro-skeleton skeleton-${props.variant ?? 'line'} ${className}`}
      style={props.style}
    >
      {props.children}
    </span>
  );
}

function MapSkeleton() {
  return (
    <RetroSkeleton
      variant="card"
      className="map-skeleton relative grid place-items-center overflow-hidden p-3"
    >
      <svg
        className="absolute inset-0 size-full"
        viewBox="0 0 160 100"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="crispEdges"
      >
        <path
          fill="var(--land)"
          d="M0 0h55v24H38v16H0zM92 0h68v28h-16v8H92zM0 64h52v36H0zM84 66h76v34H84z"
        />
        <path
          fill="var(--water)"
          d="M-2 16h20v8h12v12h12v16h12v14h16v12h12v24H68V86H56V74H42V60H30V44H18V32H8v-6H-2z"
        />
        <path
          fill="none"
          stroke="var(--card)"
          strokeWidth="4"
          d="M0 46h100V12h60M12 0v12h54v48h44v40M0 84h32V46M160 70h-26V32h-34M44 100V84h22V60"
        />
        <path
          fill="currentColor"
          opacity=".14"
          d="M19 17h12v5H19zM42 17h19v12h-8v-5H42zM72 12h12v16H72zM112 20h14v12h-6v-5h-8zM140 44h16v9h-16zM7 55h14v7H7zM15 68h11v9H15zM87 73h14v12H87zM119 78h8v10h-8zm15 0h14v15h-14z"
        />
      </svg>
      <div className="relative flex items-center gap-3 border-[3px] border-pixel bg-card px-3 py-2 font-pixel text-[0.625rem] shadow-[3px_3px_var(--shadow)] sm:text-xs">
        <img className="sprite size-8" src={compass} alt="" />
        Loading map
        <span className="loading-dots" />
      </div>
      <div className="absolute top-3 right-3 grid gap-1 border-2 border-pixel bg-card p-1">
        <RetroSkeleton variant="box" className="size-6" />
        <RetroSkeleton variant="box" className="size-6" />
      </div>
      <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 border-2 border-pixel bg-card p-3">
        <RetroSkeleton variant="badge" />
        <RetroSkeleton className="w-2/5" />
        <RetroSkeleton variant="box" className="ml-auto size-6" />
      </div>
    </RetroSkeleton>
  );
}

function EatsSkeleton() {
  return (
    <div className="eats-skeleton grid" aria-hidden="true" tabIndex={-1}>
      {[76, 58, 68, 82, 60, 72].map((width, index) => (
        <RetroSkeleton key={index} variant="card" className="flex items-center gap-3 lg:gap-4">
          <RetroSkeleton variant="box" className="skeleton-place-art shrink-0">
            <PixelIcon name="eats" />
          </RetroSkeleton>
          <div className="grid min-w-0 flex-1 gap-2">
            <div className="flex items-center gap-3">
              <RetroSkeleton variant="badge" className="w-1/3" />
              <RetroSkeleton className="w-1/4 border-l-8 border-card [--tone:var(--open-green)]" />
            </div>
            <RetroSkeleton className="h-5 lg:h-6" style={{ width: width + '%' }} />
            <div className="flex gap-3">
              <RetroSkeleton className="w-1/3" />
              <RetroSkeleton className="w-1/4" />
            </div>
          </div>
          <PixelIcon name="arrow" />
        </RetroSkeleton>
      ))}
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <RetroSkeleton variant="card" className="profile-skeleton grid gap-5">
      <div className="flex items-center gap-4">
        <RetroSkeleton variant="avatar" className="size-16 shrink-0 sm:size-20">
          <PixelIcon name="profile" />
        </RetroSkeleton>
        <div className="grid min-w-0 flex-1 gap-3">
          <RetroSkeleton className="h-5 w-3/5" />
          <RetroSkeleton variant="badge" className="w-1/3" />
        </div>
      </div>
      <div className="flex items-center gap-3 font-pixel text-xs">
        XP <RetroSkeleton variant="box" className="skeleton-xp flex-1" />
      </div>
      <div className="grid grid-cols-4 gap-3 border-t-2 border-dashed border-pixel/25 pt-5">
        {[1, 2, 3, 4].map((slot) => (
          <RetroSkeleton key={slot} variant="box" className="h-14 w-full">
            <PixelIcon name="admin" />
          </RetroSkeleton>
        ))}
      </div>
      {[1, 2].map((row) => (
        <div className="flex items-center gap-3" key={row}>
          <RetroSkeleton variant="box" className="size-7" />
          <RetroSkeleton className="w-1/2" />
          <RetroSkeleton variant="badge" className="ml-auto w-1/5" />
        </div>
      ))}
    </RetroSkeleton>
  );
}

function LeaderboardSkeleton() {
  return (
    <RetroSkeleton variant="card" className="leaderboard-skeleton py-1">
      {[58, 42, 66, 48, 60, 36].map((width, index) => (
        <div
          key={index}
          className="flex items-center gap-3 border-b-2 border-dashed border-pixel/20 py-3 font-pixel text-[0.625rem] last:border-0 sm:gap-4"
        >
          <span className="skeleton-rank grid size-8 shrink-0 place-items-center">{index + 1}</span>
          <div className="min-w-0 flex-1">
            <RetroSkeleton style={{ width: width + '%' }} />
          </div>
          <RetroSkeleton className="w-1/6" />
          XP
        </div>
      ))}
    </RetroSkeleton>
  );
}

export default RetroSkeleton;
