import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from '../src/components/ConfirmDialog';

describe('ConfirmDialog', () => {
  it('tidak merender apa pun saat isOpen bernilai false', () => {
    render(
      <ConfirmDialog
        isOpen={false}
        title="Hapus Tugas?"
        message="Tindakan ini permanen."
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('memfokuskan tombol Batal, memerangkap Tab, dan menutup saat klik backdrop', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    render(
      <ConfirmDialog
        isOpen={true}
        title="Hapus Tugas?"
        message="Tindakan ini permanen."
        confirmLabel="Ya, Hapus"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-busy', 'false');

    const cancelBtn = screen.getByRole('button', { name: 'Batal' });
    const confirmBtn = screen.getByRole('button', { name: 'Ya, Hapus' });

    expect(cancelBtn).toHaveFocus();

    await user.tab();
    expect(confirmBtn).toHaveFocus();

    await user.tab();
    expect(cancelBtn).toHaveFocus();

    await user.click(confirmBtn);
    expect(onConfirm).toHaveBeenCalledTimes(1);

    const backdrop = dialog.parentElement;
    expect(backdrop).not.toBeNull();
    if (backdrop) {
      await user.click(backdrop);
    }
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('menonaktifkan tombol, memasang aria-busy, dan menahan tutup saat isSubmitting true', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();

    render(
      <ConfirmDialog
        isOpen={true}
        title="Hapus Kategori?"
        message="Kategori akan dihapus."
        isSubmitting={true}
        onConfirm={vi.fn()}
        onCancel={onCancel}
      />
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button', { name: 'Batal' })).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Menghapus...' })
    ).toBeDisabled();

    await user.keyboard('{Escape}');
    const backdrop = dialog.parentElement;
    if (backdrop) {
      await user.click(backdrop);
    }
    expect(onCancel).not.toHaveBeenCalled();
  });
});
