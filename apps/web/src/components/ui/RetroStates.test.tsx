import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import EmptyStateCard from './EmptyStateCard';
import RetroSkeleton from './RetroSkeleton';

const views = [
  { view: 'map', action: 'Reset filters' },
  { view: 'eats', action: 'Clear search' },
  { view: 'profile', action: 'Explore map' },
  { view: 'leaderboard', action: 'Retry' },
] as const;

describe('RetroSkeleton', () => {
  it.each(views)('announces one loading status without controls for $view', ({ view }) => {
    const html = renderToStaticMarkup(<RetroSkeleton view={view} />);
    expect(html.match(/role="status"/g)).toHaveLength(1);
    expect(html).toContain('aria-busy="true"');
    expect(html).toMatch(/class="[^"]*sr-only[^"]*"[^>]*>Loading [^<]+/i);
    expect(html).not.toContain('<button');
  });

  it('defaults to a line and composes decorative placeholders inside a card', () => {
    expect(renderToStaticMarkup(<RetroSkeleton />)).toBe(
      renderToStaticMarkup(<RetroSkeleton variant="line" />),
    );
    const html = renderToStaticMarkup(
      <RetroSkeleton variant="card" className="profile-card">
        <RetroSkeleton variant="avatar" className="portrait" />
        <RetroSkeleton variant="badge" className="rank" />
        <RetroSkeleton variant="box" className="quest" />
      </RetroSkeleton>,
    );
    for (const name of ['profile-card', 'portrait', 'rank', 'quest']) {
      expect(html).toContain(name);
    }
    expect(html).not.toContain('role="status"');
  });
});

describe('EmptyStateCard', () => {
  it.each(views)('only offers the $view action when a handler is supplied', ({ view, action }) => {
    const html = renderToStaticMarkup(<EmptyStateCard view={view} />);
    expect(html).toContain('nes-container');
    expect(html).not.toContain('<button');

    const onAction = vi.fn();
    const active = renderToStaticMarkup(<EmptyStateCard view={view} onAction={onAction} />);
    expect(active).toContain('nes-btn');
    expect(active).toContain('type="button"');
    expect(active).toContain(action);
    expect(onAction).not.toHaveBeenCalled();
  });

  it('supports custom icon, text and action slots without a preset', () => {
    const html = renderToStaticMarkup(
      <EmptyStateCard
        icon={<span>★</span>}
        title="No saved stops"
        description="Save a spot to find it here."
        actionLabel="Find a stop"
        onAction={vi.fn()}
      />,
    );
    expect(html).toContain('★');
    expect(html).toContain('No saved stops');
    expect(html).toContain('Save a spot to find it here.');
    expect(html).toContain('Find a stop');
  });
});
