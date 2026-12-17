import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './index.css';
import PixelIcon from './components/PixelIcon';
import RetroButton from './components/RetroButton';
import EmptyStateCard from './components/ui/EmptyStateCard';
import RetroSkeleton, { type RetroView } from './components/ui/RetroSkeleton';

const views = ['map', 'eats', 'profile', 'leaderboard'] as const;

export default function RetroStatesPreview() {
  const [view, setView] = useState<RetroView>('map');
  const [night, setNight] = useState(false);
  const [clicks, setClicks] = useState(0);

  return (
    <main className="shell relative pt-5 pb-3 sm:pt-8">
      <header
        className="retro-card sprite relative flex min-h-40 items-start overflow-hidden
        bg-linear-to-b from-(--sky) to-(--horizon) sm:min-h-44 sm:items-center"
      >
        <div
          className="absolute right-0 bottom-0 aspect-[400/136] h-[64%] max-w-full
          bg-[image:var(--scene)] bg-contain bg-right-bottom bg-no-repeat mask-l-from-80%
          sm:h-full sm:max-w-[62%] sm:mask-l-from-65%"
        />
        <div className="relative [text-shadow:2px_2px_var(--horizon)] sm:pl-4">
          <h1 className="text-sm sm:text-xl md:text-2xl">CampusQuest</h1>
          <p className="mt-1 text-xs font-bold sm:mt-3 sm:text-lg">Loading &amp; empty states</p>
        </div>
      </header>
      <div className="mt-5 flex items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Campus view"
          className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:gap-3"
        >
          {views.map((name) => (
            <button
              type="button"
              key={name}
              aria-pressed={view === name}
              className="min-h-11 cursor-pointer border-2 border-pixel bg-card px-2 text-sm font-bold capitalize
              hover:shadow-[3px_3px_var(--pixel)] aria-pressed:bg-(--sunlight) aria-pressed:text-(--on-sunlight)
              aria-pressed:shadow-[3px_3px_var(--pixel)] sm:px-4 sm:text-base md:px-6"
              onClick={() => {
                setView(name);
                setClicks(0);
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <RetroButton
          aria-pressed={night}
          aria-label="Night mode"
          className="px-2 max-sm:absolute max-sm:top-8 max-sm:right-3 sm:px-3"
          onClick={() => {
            document.documentElement.dataset.theme = night ? 'day' : 'night';
            setNight(!night);
          }}
        >
          <PixelIcon name={night ? 'sun' : 'moon'} />
        </RetroButton>
      </div>
      <div className="grid gap-x-8 lg:grid-cols-2">
        <section>
          <h2 className="section-title">Loading</h2>
          <RetroSkeleton view={view} />
        </section>
        <section className="flex flex-col">
          <h2 className="section-title">Empty</h2>
          <EmptyStateCard view={view} className="flex-1" onAction={() => setClicks((n) => n + 1)} />
        </section>
      </div>
      <p className="mt-3 min-h-5 text-right text-sm font-bold text-open-green" role="status">
        {clicks > 0 && `Action triggered × ${clicks}`}
      </p>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<RetroStatesPreview />);
