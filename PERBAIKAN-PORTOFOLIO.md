# Perbaikan Alaverich — Konten tidak terlihat

## Perbaikan
1. `mountReveal()` dari `assets/js/app.js` sekarang diekspos melalui `window.mountReveal`.
2. `index.html` menjalankan observer setelah kartu layanan, portofolio, dan ulasan dimasukkan dari Firestore.
3. `portfolio.html` menggunakan `window.mountReveal()` setelah daftar portofolio dirender.
4. `portfolio-detail.html` menggunakan `window.mountReveal()` dan menampilkan pesan error jika pembacaan Firestore gagal.
5. Form portofolio menggunakan URL gambar publik; tidak membutuhkan Firebase Storage.

## Cara menerapkan
1. Ekstrak ZIP ini.
2. Upload/commit seluruh isi folder `alaverich-rpg` ke repository GitHub Pages yang sama, menggantikan file lama.
3. Tunggu GitHub Pages selesai deploy.
4. Buka website dengan hard refresh: `Ctrl + Shift + R`.
5. Periksa Beranda, Portofolio, dan halaman detail proyek.

## Penting
- Jangan hapus koleksi Firestore.
- Jangan mengubah Firebase project ID atau app ID.
- Firebase Storage tidak diperlukan untuk alur gambar berbasis URL.
- Jika detail masih gagal, buka DevTools > Console dan periksa pesan error Firestore yang tampil.
