# Firebase setup — Alaverich

Project ini sudah dikonfigurasi untuk project Firebase `alaverichadmin` dan Web App ID `1:169124747049:web:ab1c95c97d0c6d5dfbc938`. Jangan membuat project baru atau mengganti konfigurasi tersebut.

## Yang dilakukan versi ini
- Email/password Authentication tetap digunakan untuk login admin.
- Firestore menjadi sumber data layanan, portofolio, leads, pesan, ulasan, dan pengaturan.
- Saat admin pertama kali login, aplikasi membuat 4 dokumen layanan bawaan **hanya jika** koleksi `services` masih kosong.
- Aplikasi sengaja tidak membuat portofolio atau ulasan fiktif. Tambahkan karya asli melalui Admin → Portofolio.
- Setelah disimpan, data portofolio akan tampil otomatis di beranda, halaman Portofolio, dan halaman detail berdasarkan ID dokumen.

## Firestore Rules
Firebase Console → Firestore Database → Rules. Untuk satu akun admin yang sudah dibuat di Firebase Authentication, aturan dasar berikut dapat digunakan. Catatan: `request.auth != null` mengizinkan setiap akun Firebase yang berhasil login; jangan aktifkan pendaftaran publik untuk akun admin.

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }

    match /services/{id} { allow read: if true; allow write: if signedIn(); }
    match /portfolio/{id} { allow read: if true; allow write: if signedIn(); }
    match /reviews/{id} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasAll(['name','serviceId','rating','text','createdAt']);
      allow update, delete: if signedIn();
    }
    match /leads/{id} {
      allow create: if true;
      allow read, update, delete: if signedIn();
    }
    match /messages/{id} {
      allow create: if true;
      allow read, update, delete: if signedIn();
    }
    match /settings/{id} { allow read: if true; allow write: if signedIn(); }
  }
}
```

## Storage Rules (untuk upload cover)
Firebase Console → Storage → Rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /portfolio/{fileName} {
      allow read: if true;
      allow write: if request.auth != null
        && request.resource != null
        && request.resource.size < 5 * 1024 * 1024
        && request.resource.contentType.matches('image/.*');
    }
  }
}
```

## Langkah setelah mengganti file
1. Upload seluruh isi folder `alaverich-rpg` ke hosting yang sama (replace file lama).
2. Pastikan Email/Password aktif dan akun admin sudah dibuat di Authentication → Users.
3. Publish Firestore Rules dan Storage Rules di atas.
4. Buka `admin.html`, login, lalu tunggu layanan bawaan muncul.
5. Buka Admin → Portofolio → Tambah Portofolio. Isi data karya asli dan simpan.
6. Buka `index.html`, `portfolio.html`, dan detail karya untuk memeriksa hasilnya.

Jika Firestore sebelumnya berisi dokumen, aplikasi tidak menimpa atau menghapusnya.
