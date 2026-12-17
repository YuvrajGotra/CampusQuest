// @vitest-environment happy-dom
import { act, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DialogueBox from './DialogueBox';

let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.useFakeTimers();
  root = createRoot(document.body.appendChild(document.createElement('div')));
});

afterEach(() => {
  act(() => root.unmount());
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function render(props: Partial<ComponentProps<typeof DialogueBox>> = {}) {
  act(() => {
    root.render(
      <DialogueBox
        speakerName="Riya"
        portraitUrl="/riya.png"
        lines={['Welcome to Jhalwa!', 'Hungry?']}
        onClose={vi.fn()}
        {...props}
      />,
    );
  });
}

const dialog = () => document.querySelector('dialog')!;
const line = () => dialog().querySelector<HTMLParagraphElement>('p[aria-hidden="true"]')!;
const button = (label: string) =>
  [...dialog().querySelectorAll('button')].find((item) => item.textContent?.includes(label));

function press(key: string, target: HTMLElement = dialog()) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  act(() => {
    target.dispatchEvent(event);
  });
  return event;
}

describe('DialogueBox', () => {
  it('opens a labelled dialog with the speaker and portrait', () => {
    render();
    expect(dialog().open).toBe(true);
    expect(
      document.getElementById(dialog().getAttribute('aria-labelledby')!)?.textContent,
    ).toContain('Riya');
    expect(dialog().querySelector('img')?.getAttribute('src')).toBe('/riya.png');
  });

  it('types whole graphemes and reveals actions when the timer finishes', () => {
    render({ lines: ['🧑🏽‍🎓!'] });
    expect(button('Done')).toBeUndefined();
    act(() => {
      vi.advanceTimersToNextTimer();
    });
    expect(line().textContent).toBe('🧑🏽‍🎓');
    act(() => {
      vi.advanceTimersToNextTimer();
    });
    expect(line().textContent).toBe('🧑🏽‍🎓!');
    expect(button('Done')).toBeDefined();
  });

  it('skips and advances one step at a time with clicks, Space and Enter', () => {
    const onClose = vi.fn();
    render({ onClose });
    act(() => line().click());
    expect(line().textContent).toBe('Welcome to Jhalwa!');
    expect(button('Done')).toBeUndefined();
    press(' ');
    expect(line().textContent).toBe('');
    press('Enter');
    expect(line().textContent).toBe('Hungry?');
    act(() => button('Done')!.click());
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('offers replies and quick actions only after the final line, preserving button keys', () => {
    const onSelect = vi.fn();
    const onShowOnMap = vi.fn();
    const onRatePlace = vi.fn();
    const onClose = vi.fn();
    render({ choices: [{ label: 'Show menu', onSelect }], onShowOnMap, onRatePlace, onClose });
    press('Enter');
    expect(button('Show menu')).toBeUndefined();
    expect(button('Show on Map')).toBeUndefined();
    press('Enter');
    expect(button('Rate this Place')).toBeUndefined();
    act(() => line().click());
    const reply = button('Show menu')!;
    expect(press('Enter', reply).defaultPrevented).toBe(false);
    act(() => reply.click());
    act(() => button('Show on Map')!.click());
    act(() => button('Rate this Place')!.click());
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onShowOnMap).toHaveBeenCalledTimes(1);
    expect(onRatePlace).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
  });

  it.each(['Escape', 'close button'])('calls onClose once via %s during typing', (method) => {
    const onClose = vi.fn();
    render({ onClose });
    if (method === 'Escape') press('Escape');
    else
      act(() =>
        dialog().querySelector<HTMLButtonElement>('[aria-label="Close dialogue"]')!.click(),
      );
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('displays complete lines immediately with reduced motion', () => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    vi.spyOn(motion, 'matches', 'get').mockReturnValue(true);
    vi.spyOn(window, 'matchMedia').mockReturnValue(motion);
    render();
    expect(line().textContent).toBe('Welcome to Jhalwa!');
    press('Enter');
    expect(line().textContent).toBe('Hungry?');
  });

  it('resets progression when a reply replaces the dialogue', () => {
    render();
    press('Enter');
    press('Enter');
    render({ lines: ['Try the night canteen!'] });
    expect(button('Done')).toBeUndefined();
    press(' ');
    expect(line().textContent).toBe('Try the night canteen!');
  });

  it('keeps its position across equivalent scripts and ignores held keys', () => {
    render();
    press('Enter');
    render();
    act(() => {
      dialog().dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }),
      );
    });
    expect(line().textContent).toBe('Welcome to Jhalwa!');
  });

  it('returns focus to the dialog when the focused Skip button is replaced', () => {
    render({ lines: ['Hi'] });
    button('Skip')!.focus();
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(button('Done')).toBeDefined();
    expect(document.activeElement).toBe(dialog());
  });

  it('cleans up an active timer and renders nothing for an empty script', () => {
    render();
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    render({ lines: [] });
    expect(document.querySelector('dialog')).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });
});
