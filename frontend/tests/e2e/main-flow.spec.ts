import { expect, test } from '@playwright/test';

test.describe('Alur Utama E2E — Catatan & To-do (PRD §10)', () => {
  test('daftar → logout → login → buat kategori → buat tugas → ubah status → cari & filter → hapus tugas → hapus kategori → logout', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    const uniqueSuffix = Date.now();
    const userName = `QA User ${uniqueSuffix}`;
    const userEmail = `qa.${uniqueSuffix}@contoh.id`;
    const userPassword = 'passwordAman123';
    const categoryName = `Kuliah QA ${uniqueSuffix}`;
    const taskTitlePrimary = `Laporan Basis Data ${uniqueSuffix}`;
    const taskTitleSecondary = `Beli Buku Catatan ${uniqueSuffix}`;

    // 1. Halaman tugas terproteksi tanpa login -> diarahkan ke /login
    await page.goto('/');
    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByRole('heading', { name: 'Masuk ke Catatan & To-do' })
    ).toBeVisible();

    // 2. Daftar akun baru (US-1)
    await page.getByRole('link', { name: 'Daftar sekarang' }).click();
    await expect(page).toHaveURL(/\/register$/);

    await page.getByLabel('Nama lengkap').fill(userName);
    await page.getByLabel('Email').fill(userEmail);
    await page.getByLabel('Password').fill(userPassword);
    await page.getByRole('button', { name: 'Daftar' }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText(`Halo, ${userName}`)).toBeVisible();
    // Pastikan keadaan kosong tampil untuk pengguna baru (PRD §5)
    await expect(page.getByText('Belum ada tugas')).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Buat Tugas Pertama' })
    ).toBeVisible();

    // 3. Logout lalu login kembali dengan akun baru (US-3 & US-2)
    await page.getByRole('button', { name: 'Keluar' }).click();
    await expect(page).toHaveURL(/\/login$/);

    await page.getByLabel('Email').fill(userEmail);
    await page.getByLabel('Password').fill(userPassword);
    await page.getByRole('button', { name: 'Masuk' }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText(`Halo, ${userName}`)).toBeVisible();

    // 4. Buat kategori baru (US-10)
    await page.getByLabel('Nama kategori baru').fill(categoryName);
    await page.getByRole('button', { name: 'Tambah', exact: true }).click();
    const categoryPanel = page.getByRole('complementary', { name: 'Kategori' });
    await expect(categoryPanel.getByText(categoryName)).toBeVisible();

    // 5. Buat tugas pertama di dalam kategori baru (US-5 & US-11)
    await page.getByRole('button', { name: '+ Buat Tugas' }).click();
    await page.locator('#task-title').fill(taskTitlePrimary);
    await page
      .getByLabel('Deskripsi (opsional)')
      .fill('Menambahkan ERD dan hasil pengujian query.');
    await page.locator('#task-priority').selectOption('tinggi');
    await page.locator('#task-category').selectOption({ label: categoryName });
    await page.getByRole('button', { name: 'Simpan Tugas' }).click();

    const primaryTaskCard = page
      .locator('li.task-item')
      .filter({ hasText: taskTitlePrimary });
    await expect(primaryTaskCard).toBeVisible();
    await expect(primaryTaskCard.getByText(categoryName)).toBeVisible();
    await expect(primaryTaskCard.getByText('Prioritas: Tinggi')).toBeVisible();

    // Buat tugas kedua tanpa kategori untuk menguji filter & hapus tugas
    await page.getByRole('button', { name: '+ Buat Tugas' }).click();
    await page.locator('#task-title').fill(taskTitleSecondary);
    await page.locator('#task-priority').selectOption('rendah');
    await page.getByRole('button', { name: 'Simpan Tugas' }).click();

    const secondaryTaskCard = page
      .locator('li.task-item')
      .filter({ hasText: taskTitleSecondary });
    await expect(secondaryTaskCard).toBeVisible();
    await expect(secondaryTaskCard.getByText('Tanpa kategori')).toBeVisible();

    // 6. Ubah status tugas: todo -> doing -> done -> doing (US-7) & cek persistensi reload
    const statusSelect = primaryTaskCard.locator('select');
    await statusSelect.selectOption('doing');
    await expect(primaryTaskCard.getByText('Sedang dikerjakan')).toBeVisible();

    await statusSelect.selectOption('done');
    await expect(primaryTaskCard.getByText('Selesai')).toBeVisible();

    // Uji mundur status (done -> doing) sesuai PRD US-7
    await statusSelect.selectOption('doing');
    await expect(primaryTaskCard.getByText('Sedang dikerjakan')).toBeVisible();

    await page.reload();
    await expect(primaryTaskCard).toBeVisible();
    await expect(primaryTaskCard.getByText('Sedang dikerjakan')).toBeVisible();

    // 7. Cari & filter tugas (US-9)
    await page.getByLabel('Cari judul tugas').fill('Basis Data');
    await expect(primaryTaskCard).toBeVisible();
    await expect(secondaryTaskCard).toHaveCount(0);

    await page.locator('#filter-status').selectOption('doing');
    await page.locator('#filter-priority').selectOption('tinggi');
    await page.locator('#filter-category').selectOption({ label: categoryName });
    await expect(primaryTaskCard).toBeVisible();

    await page.getByRole('button', { name: 'Reset Filter' }).click();
    await expect(primaryTaskCard).toBeVisible();
    await expect(secondaryTaskCard).toBeVisible();

    // 8. Hapus tugas kedua dengan konfirmasi (US-8)
    await secondaryTaskCard.getByRole('button', { name: 'Hapus' }).click();
    const confirmDialog = page.getByRole('dialog');
    await expect(confirmDialog).toBeVisible();
    await expect(
      confirmDialog.getByRole('heading', { name: 'Hapus Tugas?' })
    ).toBeVisible();
    await confirmDialog.getByRole('button', { name: 'Ya, Hapus' }).click();

    await expect(secondaryTaskCard).toHaveCount(0);
    await expect(primaryTaskCard).toBeVisible();

    // 9. Hapus kategori -> tugas tetap ada dan berubah menjadi "Tanpa kategori" (US-10)
    await page
      .getByRole('button', { name: `Hapus kategori ${categoryName}` })
      .click();
    await expect(confirmDialog).toBeVisible();
    await expect(
      confirmDialog.getByRole('heading', { name: 'Hapus Kategori?' })
    ).toBeVisible();
    await confirmDialog.getByRole('button', { name: 'Ya, Hapus' }).click();

    await expect(categoryPanel.getByText(categoryName)).toHaveCount(0);
    await expect(primaryTaskCard).toBeVisible();
    await expect(primaryTaskCard.getByText('Tanpa kategori')).toBeVisible();

    // 10. Logout (US-3)
    await page.getByRole('button', { name: 'Keluar' }).click();
    await expect(page).toHaveURL(/\/login$/);

    // Verifikasi tidak ada console error selama seluruh alur
    expect(consoleErrors).toEqual([]);
  });
});
