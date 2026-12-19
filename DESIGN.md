# Grimoire of SQL — Design Document & Blueprint

## 1. Ringkasan Pemahaman (Understanding Summary)
* **Nama Produk:** Grimoire of SQL
* **Konsep Inti:** Game edukasi berbasis web bertema *Fantasy RPG Dungeon Explorer* di mana aksi, mantra pertarungan, inspeksi musuh, dan pembukaan peti harta dijalankan menggunakan query SQL asli.
* **Tujuan & Manfaat:** Mengubah pembelajaran database relasional (SQL) yang biasanya teoritis menjadi pengalaman bermain game yang seru, visual, dan memuaskan (*gamified learning*).
* **Target Pengguna:** Pelajar, mahasiswa informatika, data analyst pemula, dan gamer yang ingin menguasai SQL dari nol hingga mahir.
* **Dialek SQL yang Didukung:** **Dual-Dialect Mode** (Pemain bisa memilih mode sintaks **🐬 MySQL** atau **🐘 PostgreSQL**, dengan buku panduan yang mengulas perbedaannya).
* **Tata Letak Layar (Dual-Layout):**
  * **Default (Vertikal):** 2/3 Layar Atas untuk Panorama Game & Dungeon Arena, 1/3 Layar Bawah untuk Terminal Mantra (Skema, Editor SQL, & Hasil Query).
  * **Opsi Samping (Horizontal):** Tombol saklar di header untuk beralih ke layout split kiri-kanan (Game di kiri, Editor di kanan).
* **Fitur Utama Pembelajaran:** **Arcane Guidebook per Level** (menjelaskan fungsi SQL per lantai, perbandingan sintaks MySQL vs PostgreSQL, dan 3 tingkatan petunjuk *Tiered Hints*).

---

## 2. Arsitektur Teknis (Technical Architecture)
* **Framework:** Next.js 15 (App Router) + React 19 + TypeScript.
* **Styling & Theme:** Tailwind CSS v4 + Lucide Icons + Dark Fantasy Cyber-Arcane Theme (efek glow runes, status bars, glassmorphism).
* **Code Editor:** CodeMirror 6 / Monaco Editor dengan SQL syntax highlighting, keyboard shortcut `Ctrl + Enter` (*Cast Spell*), dan autocomplete nama kolom/tabel.
* **Database Engine:** 
  * In-Browser SQLite WebAssembly (`sql.js`) / PGlite compatibility layer.
  * 100% Client-side sandbox (0 ms latency, aman tanpa risiko server SQL injection, hemat biaya server, bisa offline).
* **State Management:** Zustand dengan middleware `persist` (sinkronisasi otomatis progres lantai, bintang, inventori item, dan draft kode pemain ke `localStorage`).
* **Deploy Target:** Vercel / Cloudflare Pages / Static Export.

---

## 3. Desain Komponen & Tata Letak Antarmuka

### A. Layout Mode 1: Vertikal (Default)
* **2/3 Layar Atas (~65% tinggi):**
  * `DungeonCanvas`: Visual ruangan dungeon, sprite monster/boss, bar HP/Mana dinamis, animasi mantra tebasan/ledakan sihir.
  * `QuestDialogue`: Dialog pemandu misterius (Arcane Mentor) berisi narasi misi lantai tersebut.
  * `CombatLog`: Riwayat efek serangan dan status pertempuran.
* **1/3 Layar Bawah (~35% tinggi):**
  * Kolom Kiri: `SchemaInspector` (daftar tabel aktif dan tipe kolom).
  * Kolom Tengah: `SpellbookEditor` (editor SQL tempat merapalkan mantra).
  * Kolom Kanan: `ResultMirror` (tabel hasil query pemain dan status kemenangan).

### B. Layout Mode 2: Horizontal (Toggle Switcher)
* Sisi Kiri (50%–60% lebar): Visual Dungeon & Dialog NPC.
* Sisi Kanan (40%–50% lebar): Spellbook Editor, Skema Tabel, dan Hasil Query.

### C. Slide-Over Panel: Arcane Guidebook
* Dibuka kapan saja lewat tombol `[ 📖 Buku Panduan ]` di header.
* Memuat penjelasan materi SQL lantai tersebut, perbandingan dialek MySQL vs PostgreSQL, dan 3 tingkatan petunjuk (*Clue Konsep* → *Pola Sintaks* → *Kunci Jawaban*).

---

## 4. Aliran Data & Siklus Permainan (Game Loop)

1. **Load Level:** Game memuat data lantai aktif dari `levels.ts` (skema tabel, seed data SQL musuh/item, target hasil query, dan isi guidebook).
2. **Init In-Memory DB:** Engine WASM mereset memori dan mengeksekusi skrip DDL/DML seed lantai tersebut.
3. **Player Casts Spell:** Pemain mengetik query di editor dan menekan `Ctrl + Enter`.
4. **Execution & Evaluation:**
   * Query dieksekusi di WASM sandbox.
   * `evaluator.ts` membandingkan baris hasil query dengan syarat kemenangan level.
   * Jika benar: Animasi mantra terpicu, HP monster berkurang/peti terbuka, suara/efek kemenangan aktif, tombol "Lanjut ke Lantai Berikutnya" muncul, dan progres tersimpan di `localStorage`.
   * Jika salah/error: Menangkap error SQLite dan menerjemahkannya ke dialog ramah pemula (misal: *"Kolom tidak dikenal"* atau *"Hasil belum memuat monster yang dicari"*).

---

## 5. Rencana Progresi Lantai (Level Roadmap MVP)

* **Lantai 1:** *The Forgotten Gateway* — Mantra dasar `SELECT * FROM doors;`
* **Lantai 2:** *Scouting the Shadows* — Memilih kolom spesifik `SELECT name, hp FROM monsters;`
* **Lantai 3:** *Chamber of Weakness* — Memfilter kondisi `WHERE element = 'Ice'`
* **Lantai 4:** *The Hoard of Greed* — Mengurutkan harta karun `ORDER BY gold_value DESC LIMIT 1`
* **Lantai 5:** *The Rune of Names* — Pencarian pola sihir `WHERE name LIKE '%Dragon%'`
* **Lantai 6:** *The Altar of Counting* — Agregasi data `SELECT COUNT(*) FROM minions;`
* **Lantai 7:** *The Grand Nexus (Final Boss)* — Menggabungkan dua tabel `INNER JOIN` antara `monsters` dan `elemental_weaknesses`.

---

## 6. Decision Log

| # | Keputusan | Alternatif | Rasional |
|---|---|---|---|
| 1 | Proyek: *Grimoire of SQL* | *Dungeon of Schemata* | Nama bertema magis, mencerminkan mantra SQL. |
| 2 | Gameplay: Fantasy RPG Dungeon Explorer | Detektif Cyber, DBA Simulator | Paling seru untuk visualisasi interaktif query sebagai mantra. |
| 3 | Engine: In-browser WASM | Backend Server DB | Zero latency, 0 biaya server, aman dari injection, offline-ready. |
| 4 | Dual-Dialect: MySQL & PostgreSQL | Single dialect | Memberikan wawasan perbedaan sintaks dunia nyata pada pemain. |
| 5 | Fitur: Arcane Guidebook per Level | Tooltip biasa | Memastikan pemula tidak frustrasi dan paham fungsi tiap level. |
| 6 | Layout: 2/3 Atas Game, 1/3 Bawah Script + Toggle Kiri-Kanan | Single fixed layout | Fleksibilitas maksimal sesuai kenyamanan pemain. |
