import { expect, test } from '@playwright/test';

const VIEWPORT_WIDTHS = [375, 796, 1280] as const;

test.describe('E2E Validasi Form, Halaman 404, Aksesibilitas & Responsif (Fase 2)', () => {
  test('menampilkan halaman 404 ramah pengguna dan menavigasi kembali ke /login dan /register', async ({
    page,
  }) => {
    await page.goto('/halaman-tidak-dikenal');

    await expect(
      page.getByRole('heading', { name: 'Halaman Tidak Ditemukan' })
    ).toBeVisible();
    await expect(page.getByText('Kode Error 404')).toBeVisible();

    await page.getByRole('link', { name: 'Masuk ke Akun' }).click();
    await expect(page).toHaveURL(/\/login$/);

    await page.goto('/rute-lain-tidak-ada');
    await page.getByRole('link', { name: 'Daftar Akun' }).click();
    await expect(page).toHaveURL(/\/register$/);
  });

  test('memvalidasi inline form auth dan mendukung toggle visibilitas password', async ({
    page,
  }) => {
    await page.goto('/login');

    await page.getByRole('button', { name: 'Masuk' }).click();
    const loginEmail = page.getByLabel('Email');
    const loginPassword = page.getByLabel('Password');

    await expect(loginEmail).toHaveAttribute('aria-invalid', 'true');
    await expect(loginPassword).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByText('Format email tidak valid.')).toBeVisible();
    await expect(page.getByText('Password wajib diisi.')).toBeVisible();

    await page.getByRole('button', { name: 'Tampilkan kata sandi' }).click();
    await expect(loginPassword).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Sembunyikan kata sandi' }).click();
    await expect(loginPassword).toHaveAttribute('type', 'password');

    await page.getByRole('link', { name: 'Daftar sekarang' }).click();
    await expect(page).toHaveURL(/\/register$/);

    await page.getByRole('button', { name: 'Daftar' }).click();
    await expect(
      page.getByText('Nama wajib diisi (1 sampai 100 karakter).')
    ).toBeVisible();
    await expect(page.getByText('Password minimal 8 karakter.')).toBeVisible();
  });

  for (const width of VIEWPORT_WIDTHS) {
    test(`layout auth-card tetap proporsional tanpa overflow horizontal di viewport ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 840 });
      await page.goto('/login');

      const metrics = await page.evaluate(() => {
        const card = document.querySelector('.auth-card');
        const rect = card ? card.getBoundingClientRect() : null;
        return {
          cardWidth: rect ? Math.round(rect.width) : 0,
          hasHorizontalOverflow:
            document.documentElement.scrollWidth > window.innerWidth,
        };
      });

      expect(metrics.cardWidth).toBeGreaterThanOrEqual(280);
      expect(metrics.hasHorizontalOverflow).toBe(false);
    });
  }

  test('menyajikan favicon.svg dan robots.txt tanpa console error di /login', async ({
    page,
    request,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('/login');
    await expect(
      page.getByRole('heading', { name: 'Masuk ke Catatan & To-do' })
    ).toBeVisible();

    const faviconRes = await request.get('/favicon.svg');
    expect(faviconRes.status()).toBe(200);
    expect(await faviconRes.text()).toContain('<svg');

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain('User-agent: *');

    expect(consoleErrors).toEqual([]);
  });
});
