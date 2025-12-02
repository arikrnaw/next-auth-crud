# Frontend - Portal Autentikasi

## Setup

1. Install dependencies:

```bash
npm install
```

2. Buat file `.env` dari `.env.example`:

```bash
cp .env.example .env
```

3. Update `NEXT_PUBLIC_API_URL` di `.env` sesuai dengan URL backend Anda.

4. Jalankan development server:

```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:3000`

## Fitur

- **Register**: Halaman pendaftaran user baru
- **Login**: Halaman login
- **Dashboard**: Halaman utama untuk melihat dan mengelola produk
- **Profile**: Halaman profil user
- **CRUD Produk**: Create, Read, Update, Delete produk

## Teknologi

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- radix/ui components
- Axios untuk HTTP requests
- js-cookie untuk session management
