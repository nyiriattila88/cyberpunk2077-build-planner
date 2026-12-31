import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { placePopup, type PopupSide } from './popup-placement';

// How long a popup stays after the pointer leaves its element, long enough to cross the gap to it.
const HIDE_DELAY_MS = 150;

const InsidePopup = createContext(false);

// Whether the caller is rendered on a card, whose content opens no card of its own.
export const useInsidePopup = (): boolean => useContext(InsidePopup);

// What the element a popup describes spreads onto itself. An element with a click of its own sets its
// `onClick` after the spread, so a tap on a touch screen runs that and the popup keeps to hover and
// focus.
export type PopupTrigger = {
  readonly ref: (element: Element | null) => void;
  readonly 'aria-describedby': string | undefined;
  readonly onPointerEnter: (event: PointerEvent) => void;
  readonly onPointerLeave: (event: PointerEvent) => void;
  readonly onPointerDown: (event: PointerEvent) => void;
  readonly onClick: () => void;
  readonly onFocus: () => void;
  readonly onBlur: () => void;
};

type Place = { readonly left: number; readonly top: number };

// A phone's screen, whose pointer cannot hover. A card there opens on a tap alone, so a focus that
// follows a tap, as when a picker hands the focus back to its slot, opens none.
const touchOnly = (): boolean => window.matchMedia('(hover: none)').matches;

// A card floating beside an element, opened by hovering or focusing the element or by tapping it on a
// touch screen, and closed by leaving it, moving the focus away, Escape or a tap elsewhere. It never
// takes the focus, and the element names it as its description while it is open. The caller spreads
// `trigger` onto the element and renders `popup` beside it. Without `content` it never opens.
export function usePopup(
  content: (() => ReactNode) | undefined,
  side: PopupSide = 'beside',
): {
  readonly trigger: PopupTrigger;
  readonly popup: ReactNode;
  // Closes the popup at once, as when its element is picked up for a drag.
  readonly hide: () => void;
} {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<Place | null>(null);
  const anchor = useRef<Element | null>(null);
  const card = useRef<HTMLDivElement | null>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  // A touch opens the popup on its tap, not on the focus or the pointer entering that come before.
  const touch = useRef(false);

  const enabled = content !== undefined;
  const show = useCallback((): void => {
    window.clearTimeout(hideTimer.current);
    setOpen(enabled);
  }, [enabled]);
  const hide = useCallback((): void => {
    window.clearTimeout(hideTimer.current);
    setOpen(false);
    setPlace(null);
  }, []);
  const hideSoon = useCallback((): void => {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(hide, HIDE_DELAY_MS);
  }, [hide]);

  useEffect(
    () => () => {
      window.clearTimeout(hideTimer.current);
    },
    [],
  );

  // Placed before the first paint, so the card never shows at the wrong place.
  useLayoutEffect(() => {
    if (!open) return;
    const measure = (): void => {
      if (anchor.current === null || card.current === null) return;
      setPlace(
        placePopup(
          anchor.current.getBoundingClientRect(),
          { width: card.current.offsetWidth, height: card.current.offsetHeight },
          { width: document.documentElement.clientWidth, height: window.innerHeight },
          side,
        ),
      );
    };
    measure();
    window.addEventListener('scroll', measure, true);
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('resize', measure);
    };
  }, [open, side]);

  useEffect(() => {
    if (!open) return;
    // Escape closes the popup alone: a list the element sits in stays open for the next Escape.
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      hide();
    };
    const onPointerDown = (event: globalThis.PointerEvent): void => {
      const { target } = event;
      if (!(target instanceof Node)) return;
      if (anchor.current?.contains(target) === true || card.current?.contains(target) === true) {
        return;
      }
      hide();
    };
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, [open, hide]);

  const trigger: PopupTrigger = {
    ref: (element) => {
      anchor.current = element;
    },
    'aria-describedby': open && enabled ? id : undefined,
    onPointerEnter: (event) => {
      if (event.pointerType !== 'touch') show();
    },
    onPointerLeave: (event) => {
      if (event.pointerType !== 'touch') hideSoon();
    },
    onPointerDown: (event) => {
      touch.current = event.pointerType === 'touch';
    },
    onClick: () => {
      if (!touch.current) return;
      touch.current = false;
      if (open) hide();
      else show();
    },
    onFocus: () => {
      if (!touch.current && !touchOnly()) show();
    },
    onBlur: () => {
      touch.current = false;
      hide();
    },
  };

  return {
    trigger,
    hide,
    popup:
      open &&
      enabled &&
      createPortal(
        <div
          ref={card}
          id={id}
          role="tooltip"
          className="popup"
          style={place ?? { left: 0, top: 0, visibility: 'hidden' }}
          onPointerEnter={() => {
            window.clearTimeout(hideTimer.current);
          }}
          onPointerLeave={(event) => {
            if (event.pointerType !== 'touch') hideSoon();
          }}
        >
          <InsidePopup value={true}>{content()}</InsidePopup>
        </div>,
        document.body,
      ),
  };
}
