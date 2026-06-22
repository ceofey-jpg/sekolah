# sekolah

Proyek situs web sekolah modern (statik).

Cara menjalankan:

- Buka `index.html` di browser secara langsung, atau
- Jalankan server sederhana:

```
python3 -m http.server 8000

# lalu buka http://localhost:8000
```

File utama:

- `index.html`
- `assets/styles.css`
- `assets/script.js`

Halaman tambahan:

- `ppdb.html` — Form pendaftaran siswa baru (PPDB). Data disimpan di `localStorage` dan dapat diunduh sebagai JSON.
 - `ppdb.html` — Form pendaftaran siswa baru (PPDB). Data disimpan di `localStorage` dan dapat diunduh sebagai JSON.
 - `dashboard.html` — Dashboard sederhana: statistik siswa, guru, kelas, dan pengumuman.
 - PPDB sekarang menyertakan `nomor pendaftaran` otomatis (format `PPDB-YYYYMMDD-XXXX`) dan `status` (Pending/Diterima/Ditolak).
 - Di `dashboard.html` ada daftar pendaftar untuk melihat dan mengubah status, serta mengunduh data pendaftar individual.

Silakan minta perubahan layout, warna, atau fitur tambahan.