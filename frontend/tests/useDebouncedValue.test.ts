import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useDebouncedValue } from '../src/hooks/useDebouncedValue';

describe('useDebouncedValue', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('menunda pembaruan nilai sampai jeda selesai dan membatalkan timer lama saat nilai berubah cepat', () => {
    vi.useFakeTimers();

    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebouncedValue(value, delay),
      { initialProps: { value: '', delay: 250 } }
    );

    expect(result.current).toBe('');

    rerender({ value: 'P', delay: 250 });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current).toBe('');

    rerender({ value: 'Pr', delay: 250 });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current).toBe('');

    rerender({ value: 'Prisma', delay: 250 });
    act(() => {
      vi.advanceTimersByTime(249);
    });
    expect(result.current).toBe('');

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe('Prisma');
  });

  it('langsung memperbarui nilai ketika delayMs bernilai 0', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebouncedValue(value, delay),
      { initialProps: { value: 'awal', delay: 0 } }
    );

    expect(result.current).toBe('awal');
    rerender({ value: 'baru', delay: 0 });
    expect(result.current).toBe('baru');
  });
});
