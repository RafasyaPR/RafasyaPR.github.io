# TVA Portfolio

## Menjalankan project

```bash
npm install
npm run dev
```

## Perubahan tampilan terbaru

- Kartu/personnel ID TVA di sisi kanan hero dihapus seluruhnya.
- Hero menjadi satu kolom teks, tanpa panel, emblem, orbit, atau animasi kartu.
- Hero mengisi tinggi viewport (`min-h-screen`).
- Setiap section pada halaman utama memakai `.portfolio-section` dengan tinggi minimum satu viewport (`100svh`). Section akan bertambah tinggi secara alami jika kontennya lebih panjang, sehingga konten tidak terpotong.
- Navbar fixed tetap berada di atas, dan anchor scroll diberi offset 56px agar judul section tidak tertutup navbar.

File yang diubah: `components/sections/Hero.tsx`, `app/page.tsx`, dan `app/globals.css`.

## Background animasi Faulty Terminal

- Background `FaultyTerminal` dipasang secara global di `app/layout.tsx`, sehingga tetap terlihat saat berpindah halaman dan scroll.
- Implementasi canvas ada di `components/effects/FaultyTerminal.tsx` dan mendukung `tint`, `glyphs`, `scale`, `digitSize`, `timeScale`, `brightness`, `glow`, `persistence`, `mouseStrength`, `mouseGlow`, `curvature`, `vignette`, `clickEffect`, `glitchAmount`, `noiseAmp`, dan `chromaticAberration`.
- Warna terminal diatur ke orange `#f97316`. Layer background berada di belakang konten, sementara interaksi mouse dan klik didengar dari window.
- Tidak ada dependency tambahan yang perlu dipasang.

## Struktur komponen
- `components/layout` : navbar, footer, kerangka halaman
- `components/sections` : hero, about, skills, contact
- `components/gallery` : galeri lengkung (Certificate & Design) dan popup preview
- `components/effects` : background, lanyard, teks animasi
- `components/ui` : komponen kecil (Reveal, Typewriter, Boot)

Arah lengkungan galeri diatur lewat `bend` (positif: ujung turun, negatif: ujung naik).
