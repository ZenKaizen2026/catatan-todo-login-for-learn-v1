import { useRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { useModalFocusTrap } from '../src/hooks/useModalFocusTrap';

interface HarnessProps {
  onEscape?: () => void;
  isEscapeDisabled?: boolean;
}

function FocusTrapHarness({
  onEscape,
  isEscapeDisabled = false,
}: HarnessProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const firstBtnRef = useRef<HTMLButtonElement | null>(null);

  useModalFocusTrap({
    isOpen,
    containerRef: dialogRef,
    initialFocusRef: firstBtnRef,
    onEscape: () => {
      onEscape?.();
      setIsOpen(false);
    },
    isEscapeDisabled,
  });

  return (
    <div>
      <button type="button" onClick={() => setIsOpen(true)}>
        Buka Modal
      </button>
      {isOpen && (
        <div ref={dialogRef} role="dialog" aria-modal="true">
          <button ref={firstBtnRef} type="button" onClick={() => setIsOpen(false)}>
            Tombol Pertama
          </button>
          <button type="button">Tombol Kedua</button>
        </div>
      )}
    </div>
  );
}

describe('useModalFocusTrap', () => {
  it('memerangkap fokus Tab dan Shift+Tab di dalam modal lalu mengembalikan fokus saat ditutup', async () => {
    const user = userEvent.setup();
    render(<FocusTrapHarness />);

    const trigger = screen.getByRole('button', { name: 'Buka Modal' });
    await user.click(trigger);

    const first = screen.getByRole('button', { name: 'Tombol Pertama' });
    const second = screen.getByRole('button', { name: 'Tombol Kedua' });

    expect(first).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');

    await user.tab();
    expect(second).toHaveFocus();

    await user.tab();
    expect(first).toHaveFocus();

    await user.tab({ shift: true });
    expect(second).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(trigger).toHaveFocus();
  });

  it('tidak menjalankan onEscape ketika isEscapeDisabled bernilai true', async () => {
    const user = userEvent.setup();
    const onEscape = vi.fn();
    render(<FocusTrapHarness onEscape={onEscape} isEscapeDisabled={true} />);

    await user.click(screen.getByRole('button', { name: 'Buka Modal' }));
    await user.keyboard('{Escape}');

    expect(onEscape).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
