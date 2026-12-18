import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
  ).filter(
    (element) =>
      !element.hasAttribute('hidden') &&
      element.getAttribute('aria-hidden') !== 'true'
  );
}

interface UseModalFocusTrapOptions {
  isOpen: boolean;
  containerRef: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
  onEscape?: () => void;
  isEscapeDisabled?: boolean;
}

/**
 * Menjaga fokus keyboard (`Tab`/`Shift+Tab`) tetap di dalam modal saat terbuka,
 * mengunci scroll latar, menangani `Escape`, dan mengembalikan fokus ke elemen asal saat ditutup.
 */
export function useModalFocusTrap({
  isOpen,
  containerRef,
  initialFocusRef,
  onEscape,
  isEscapeDisabled = false,
}: UseModalFocusTrapOptions): void {
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const container = containerRef.current;
    if (container) {
      const target =
        initialFocusRef?.current ?? getFocusableElements(container)[0] ?? null;
      target?.focus();
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key !== 'Tab' || !containerRef.current) {
        return;
      }

      const focusable = getFocusableElements(containerRef.current);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !containerRef.current.contains(active)) {
          event.preventDefault();
          last?.focus();
        }
        return;
      }

      if (active === last || !containerRef.current.contains(active)) {
        event.preventDefault();
        first?.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      const previous = previousFocusRef.current;
      if (previous && previous.isConnected) {
        previous.focus();
      }
    };
  }, [isOpen, containerRef, initialFocusRef]);

  useEffect(() => {
    if (!isOpen || !onEscape) {
      return;
    }

    function handleEscape(event: KeyboardEvent): void {
      if (event.key === 'Escape' && !isEscapeDisabled) {
        onEscape?.();
      }
    }

    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onEscape, isEscapeDisabled]);
}
