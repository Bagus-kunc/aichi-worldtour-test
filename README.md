# 旅ろっ！愛知 × ぐるっとツアー (Tabiro! Aichi × Gurutto Tour) - Frontend

Frontend aplikasi web gamifikasi pariwisata **"旅ろっ！愛知 × ぐるっとツアー"** (Tabiro! Aichi × Gurutto Tour). Aplikasi ini dirancang menggunakan **Nuxt 3** untuk memberikan pengalaman interaktif bagi pengguna dalam mengoleksi maskot lokal Aichi (Morizo & Kiccoro) melalui mekanisme Gacha/Spin, kuis, pemindaian QR code, serta navigasi peta interaktif.

Aplikasi ini dioptimalkan sepenuhnya untuk tampilan mobile dan integrasi *in-app webview* (seperti LINE, Instagram, WeChat, dsb).

---

## 🚀 Fitur Utama

- 🎮 **Game Gacha / Spin**: Mekanisme undian karakter interaktif dengan animasi putaran halus dan sistem keamanan *double-trigger prevention*.
- 📊 **Interactive Dashboard**: Tampilan grid dinamis untuk memantau koleksi karakter, level saat ini, serta akumulasi EXP rewards secara real-time.
- 🗺️ **Peta Interaktif (Mapbox GL)**: Peta kustom terintegrasi untuk melacak lokasi acara dan titik tur di wilayah Aichi.
- 🎫 **Sistem Klaim & Redeem**: Alur penukaran voucher hadiah yang aman, didukung dengan pemindaian barcode/QR code.
- 🌐 **Dukungan Multi-bahasa (i18n)**: Lokalisasi konten dinamis sesuai preferensi pengguna.
- 📱 **Mobile & WebView Optimized**: Penanganan khusus untuk mendeteksi bounce-scroll iOS, penyesuaian area aman layar (*safe area*), serta penanganan autoplay video pada berbagai browser eksternal.

---

## 🛠️ Teknologi & Library Utama

Aplikasi ini dibangun menggunakan ekosistem frontend modern berikut:

| Kategori | Teknologi | Deskripsi |
|---|---|---|
| **Core Framework** | [Nuxt 3](https://nuxt.com/) (Vue 3, TypeScript) | SSR/Static generation & routing dinamis |
| **State Management** | [Pinia](https://pinia.vuejs.org/) & `@pinia-plugin-persistedstate/nuxt` | Manajemen state global dan persistensi data lokal |
| **UI Components** | [PrimeVue 4](https://primevue.org/) (Preset Aura) | Komponen UI kaya fitur dan responsif |
| **Styling** | [Tailwind CSS 3](https://tailwindcss.com/) & Sass (SCSS) | Kerangka kerja utilitas CSS untuk tata letak modern |
| **Interactive Map** | [Mapbox GL](https://docs.mapbox.com/mapbox-gl-js/) | Peta kustom interaktif berkinerja tinggi |
| **Utilitas** | Axios, Moment.js, Lodash-Debounce, Easy-Ease | Penanganan HTTP, manipulasi waktu, optimasi performa input, dan animasi |

---

## 📋 Persyaratan Sistem

Sebelum memulai instalasi, pastikan sistem Anda memenuhi persyaratan berikut:
- **Node.js**: Versi `20.x` (sangat direkomendasikan menggunakan Node LTS terbaru)
- **Package Manager**: [PNPM](https://pnpm.io/) (direkomendasikan versi `9.x`), namun Anda juga dapat menggunakan NPM, Yarn, atau Bun.

---

## ⚙️ Pengaturan & Instalasi

### 1. Salin File Environment
Buat salinan dari berkas `.env.example` menjadi `.env` di direktori utama:

```bash
cp .env.example .env
```

Buka berkas `.env` tersebut dan isi variabel environment yang diperlukan (seperti URL API, kunci API Google, dsb).

### 2. Instal Dependensi
Gunakan package manager pilihan Anda untuk menginstal semua pustaka pendukung:

```bash
# Menggunakan pnpm (rekomendasi)
pnpm install

# Menggunakan npm
npm install

# Menggunakan yarn
yarn install

# Menggunakan bun
bun install
```

---

## 💻 Perintah CLI (Scripts)

Berikut adalah daftar perintah yang dapat digunakan untuk pengembangan dan perilisan aplikasi:

### Pengembangan Lokal (Development)
Menjalankan server pengembangan lokal dengan fitur *Hot Module Replacement (HMR)* di `http://localhost:3000`:
```bash
pnpm dev
```

### Build untuk Produksi (Production Build)
Mengompilasi aplikasi frontend untuk siap di-deploy ke server produksi:
```bash
pnpm build
```

### Preview Hasil Build
Menjalankan server lokal untuk menguji hasil build produksi secara lokal sebelum proses deploy:
```bash
pnpm preview
```

### Static Site Generation (SSG)
Jika ingin merender halaman menjadi file HTML statis:
```bash
pnpm generate
```

---

## 🐳 Deployment dengan Docker

Aplikasi ini telah dilengkapi konfigurasi Docker untuk mempermudah proses CI/CD dan deployment berbasis container.

1. Gunakan berkas template `Dockerfile.example` untuk konfigurasi build multi-stage yang aman dan ringan.
2. Gunakan `docker-compose.yml.example` untuk menjalankan container di server lokal atau server staging:

```bash
# Menggunakan Docker Compose (sesuaikan port mapping terlebih dahulu)
docker compose up --build -d
```

---

## 🤝 Standar Kode & Kontribusi

Kami sangat menjaga kualitas kode agar tetap konsisten dan mudah dirawat. Pastikan Anda memperhatikan poin berikut saat berkontribusi:

- **Linting & Formatter**: Proyek ini menggunakan **ESLint** dan **Prettier** untuk penataan kode. Jalankan formatter sebelum melakukan commit.
- **Git Commit & Pull Request**:
  - Tulis pesan commit secara deskriptif.
  - Setiap Pull Request harus menggunakan template yang disediakan di [.github/pull_request_template.md](file:///.github/pull_request_template.md).
  - Pastikan untuk memperbarui berkas [CHANGELOG.md](file:///CHANGELOG.md) sesuai dengan standarisasi versi rilis yang dilakukan.
