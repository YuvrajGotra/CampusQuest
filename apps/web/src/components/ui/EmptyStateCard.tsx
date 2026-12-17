import type { ReactNode } from 'react';
import cat from '../../../../../assets/sprites/campus-cat.png';
import sign from '../../../../../assets/sprites/campus-signpost.png';
import cart from '../../../../../assets/sprites/jhalwa-juice-cart.png';
import backpack from '../../../../../assets/sprites/fresher-backpack.png';
import scroll from '../../../../../assets/sprites/quest-scroll.png';
import coin from '../../../../../assets/sprites/xp-coin.png';
import RetroCard from '../RetroCard';
import RetroButton from '../RetroButton';
import type { RetroView } from './RetroSkeleton';
import '../../styles/retro-states.css';

const states = {
  map: {
    title: 'No pins in sight',
    description: 'Nothing matches these filters. Reset them to see every stop around IIITA.',
    action: 'Reset filters',
    sprite: sign,
    companion: cat,
  },
  eats: {
    title: 'No spots found',
    description: 'Try searching for “chai” or “Maggi”, or clear your search to see all of Jhalwa.',
    action: 'Clear search',
    sprite: cart,
    companion: cat,
  },
  profile: {
    title: 'No badges yet',
    description: 'Looking for a quest between classes? Start with the IIITA campus map.',
    action: 'Explore map',
    sprite: backpack,
    companion: scroll,
  },
  leaderboard: {
    title: 'No scores yet',
    description: 'No one has earned XP this week. Finish a quest to put your name up here.',
    action: 'Retry',
    sprite: coin,
    companion: null,
  },
} satisfies Record<
  RetroView,
  { title: string; description: string; action: string; sprite: string; companion: string | null }
>;

export type EmptyStateCardProps = {
  icon?: ReactNode;
  className?: string;
  onAction?: () => void;
  actionLabel?: string;
} & (
  | { view: RetroView; title?: string; description?: string }
  | { view?: never; title: string; description: string }
);

export function EmptyStateCard({
  view,
  title,
  description,
  icon,
  className = '',
  onAction,
  actionLabel,
}: EmptyStateCardProps) {
  const preset = view && states[view];
  return (
    <RetroCard as="section" className={`empty-state ${className}`}>
      {icon != null ? (
        <div aria-hidden="true" className="sprite text-5xl">
          {icon}
        </div>
      ) : (
        preset && (
          <div className="empty-scene sprite" aria-hidden="true" data-view={view}>
            <img src={preset.sprite} width="96" height="96" alt="" />
            {preset.companion && (
              <img
                className="absolute bottom-2.5 left-[71%]"
                src={preset.companion}
                width="40"
                height="40"
                alt=""
              />
            )}
            {view === 'leaderboard' && (
              <div className="flex items-end font-pixel text-xs text-(--on-sunlight) [&>span]:border-2 [&>span]:border-(--on-sunlight) [&>span]:pt-1">
                <span className="h-7 w-10 bg-[#bed2e8]">2</span>
                <span className="h-10 w-12 bg-(--sunlight)">1</span>
                <span className="h-6 w-10 bg-[#f3a475]">3</span>
              </div>
            )}
          </div>
        )
      )}
      <h2 className="text-sm leading-relaxed sm:text-base">{title ?? preset?.title}</h2>
      <p className="max-w-[40ch] text-pretty text-muted">{description ?? preset?.description}</p>
      {onAction && (
        <RetroButton variant="primary" onClick={onAction}>
          {actionLabel ?? preset?.action ?? 'Retry'}
        </RetroButton>
      )}
    </RetroCard>
  );
}

export default EmptyStateCard;
