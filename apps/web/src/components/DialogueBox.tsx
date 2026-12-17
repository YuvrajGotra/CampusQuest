import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import PixelIcon from './PixelIcon';
import RetroButton from './RetroButton';

export interface DialogueBoxProps {
  speakerName: string;
  portraitUrl: string;
  lines: string[];
  choices?: { label: string; onSelect: () => void }[];
  onShowOnMap?: () => void;
  onRatePlace?: () => void;
  onClose: () => void;
}

// A reply can replace the script without unmounting the parent. Identical lines
// in a fresh array, on the other hand, should not restart the conversation.
export default function DialogueBox(props: DialogueBoxProps) {
  if (!props.lines.length) return null;
  return <Conversation key={JSON.stringify([props.speakerName, props.lines])} {...props} />;
}

const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null;

function Conversation(props: DialogueBoxProps) {
  const { speakerName, portraitUrl, lines, choices, onClose } = props;
  const dialog = useRef<HTMLDialogElement>(null);
  const speakerId = useId();
  const lineId = useId();
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(0);
  const line = lines[index]!;
  const letters = useMemo(
    () => (segmenter ? Array.from(segmenter.segment(line), (s) => s.segment) : Array.from(line)),
    [line],
  );
  const [reducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const typing = !reducedMotion && visible < letters.length;
  const finished = !typing && index === lines.length - 1;

  useLayoutEffect(() => {
    const box = dialog.current!;
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    box.showModal();
    box.focus();
    box.scrollTop = 0;
    return () => {
      box.close();
      document.documentElement.style.overflow = previousOverflow;
    };
  }, []);

  useLayoutEffect(() => {
    // Skip may have had focus when the final replies replaced it.
    const box = dialog.current!;
    if (finished && !box.contains(document.activeElement)) box.focus({ preventScroll: true });
  }, [finished]);

  useEffect(() => {
    if (!typing) return;
    const timer = window.setInterval(() => setVisible((count) => count + 1), 30);
    return () => window.clearInterval(timer);
  }, [index, typing]);

  function advance() {
    if (typing) {
      setVisible(letters.length);
    } else if (!finished) {
      setVisible(0);
      setIndex(index + 1);
      dialog.current?.scrollTo(0, 0);
    } else if (!choices?.length) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={speakerId}
      aria-describedby={lineId}
      className="fixed inset-x-0 top-auto bottom-[calc(1.25rem+env(safe-area-inset-bottom))] mx-auto
        max-h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] w-[min(52rem,100%-2.5rem)] max-w-none
        overflow-y-auto overscroll-contain border-4 border-(--on-sunlight) bg-card p-1 text-ink
        shadow-[0_0_0_3px_var(--sunlight),0_0_0_7px_var(--on-sunlight),0_7px_0_7px_#11142aa6]
        outline-none backdrop:bg-[#0b0f25]/35 sm:bottom-10"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' && event.key !== ' ' && event.key !== 'Enter') return;
        event.stopPropagation();
        if (event.repeat) {
          event.preventDefault();
          return;
        }
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose();
        } else if (event.target === event.currentTarget) {
          event.preventDefault();
          advance();
        }
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget && !(event.target as Element).closest('button')) {
          advance();
        }
      }}
    >
      <div className="relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-3 border-2 border-pixel/50 p-3 wrap-anywhere sm:gap-x-6 sm:p-5">
        <div className="relative size-16 self-start border-[3px] border-(--on-sunlight) bg-[#8cddd5] shadow-[3px_3px_var(--shadow)] sm:row-span-2 sm:size-[114px]">
          <img className="sprite absolute size-full object-contain" src={portraitUrl} alt="" />
        </div>
        <header className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 pr-10 sm:gap-4">
          <h2
            id={speakerId}
            className="bg-(--sunlight) px-3 py-2 text-[0.7rem] leading-relaxed text-(--on-sunlight) shadow-[0_3px_#c58431] sm:text-sm"
          >
            {speakerName}
          </h2>
          <span className="hidden flex-1 border-t-2 border-dashed border-pixel/25 sm:block" />
          {lines.length > 1 && (
            <span className="font-pixel text-[0.5625rem] text-muted sm:text-[0.625rem]">
              {index + 1} / {lines.length}
            </span>
          )}
        </header>
        {/* Announce each line once, independently of the visual typewriter. */}
        <p id={lineId} className="sr-only" role="status">
          {line}
        </p>
        <p
          aria-hidden="true"
          className="col-span-2 min-h-[3em] self-start text-lg leading-normal font-medium whitespace-pre-line sm:col-span-1 sm:text-xl"
        >
          {typing ? letters.slice(0, visible).join('') : line}
          {typing && (
            <span className="ml-1 inline-block h-[1em] w-2 align-text-bottom bg-gold-xp" />
          )}
        </p>
        <footer className="col-span-2 flex min-h-16 flex-wrap items-center gap-2 border-t-2 border-dashed border-pixel/25 pt-3 sm:gap-x-3">
          {finished ? (
            <Replies {...props} />
          ) : (
            <button
              type="button"
              className="ml-auto flex min-h-12 cursor-pointer items-center gap-3 pr-1 font-pixel text-xs hover:text-gold-xp"
              onClick={advance}
            >
              <kbd
                aria-hidden="true"
                className="hidden border-2 border-pixel/50 px-2 py-1 font-body text-sm font-bold text-muted shadow-[0_2px_var(--shadow)] sm:inline"
              >
                Space
              </kbd>
              {typing ? 'Skip' : 'Next'}
              <PixelIcon name="arrow" />
            </button>
          )}
        </footer>
        <button
          type="button"
          aria-label="Close dialogue"
          className="absolute top-2 right-1 grid size-11 cursor-pointer place-items-center hover:bg-surface sm:top-4 sm:right-3"
          onClick={onClose}
        >
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 12 12"
            fill="currentColor"
            shapeRendering="crispEdges"
          >
            <path d="M0 0h3v2h2v2h2V2h2V0h3v3h-2v2H8v2h2v2h2v3H9v-2H7V8H5v2H3v2H0V9h2V7h2V5H2V3H0z" />
          </svg>
        </button>
      </div>
    </dialog>
  );
}

function Replies({ choices, onShowOnMap, onRatePlace, onClose }: DialogueBoxProps) {
  const replies = choices?.length ? choices : [{ label: 'Done', onSelect: onClose }];
  return (
    <>
      {replies.map(({ label, onSelect }, i) => (
        <RetroButton
          key={i}
          className="max-sm:grow max-sm:px-2"
          variant={i === 0 ? 'primary' : 'default'}
          onClick={onSelect}
        >
          {label}
        </RetroButton>
      ))}
      {(onShowOnMap || onRatePlace) && (
        <div
          className="flex w-full flex-wrap items-center justify-around gap-x-2 text-[0.8125rem] font-bold
          sm:ml-auto sm:w-auto sm:gap-x-5 sm:text-sm [&_svg]:text-gold-xp max-sm:[&_svg]:size-4"
        >
          {onShowOnMap && (
            <button
              type="button"
              className="flex min-h-11 cursor-pointer items-center gap-2 hover:underline"
              onClick={onShowOnMap}
            >
              <PixelIcon name="map" /> Show on Map
            </button>
          )}
          {onRatePlace && (
            <button
              type="button"
              className="flex min-h-11 cursor-pointer items-center gap-2 hover:underline"
              onClick={onRatePlace}
            >
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 16 16"
                fill="currentColor"
                shapeRendering="crispEdges"
              >
                <path d="M7 0h2v3h1v2h6v2h-2v2h-2v3h1v3h-2v-1H9v-1H7v1H5v1H3v-3h1V9H2V7H0V5h6V3h1z" />
              </svg>
              Rate this Place
            </button>
          )}
        </div>
      )}
    </>
  );
}
