<div align="center">

# Grimoire of SQL

### Fantasy RPG dungeon explorer web game where every battle action, enemy scout, and treasure unlock is cast with real SQL queries.

**100% client-side in-browser SQLite WebAssembly (`sql.js`) sandbox · Dual-dialect MySQL & PostgreSQL mode · Real-time SQL auto-UPPERCASE formatter**

[![Next.js](https://img.shields.io/badge/Next.js-16.4-000000?style=flat-square&logo=next.js)](package.json)
[![React](https://img.shields.io/badge/React-19.3-61DAFB?style=flat-square&logo=react&logoColor=000)](package.json)
[![SQLite WASM](https://img.shields.io/badge/Engine-sql.js%20WASM-0F80CC?style=flat-square&logo=sqlite)](src/lib/sqlEngine.ts)
[![License](https://img.shields.io/badge/License-ISC-22C55E?style=flat-square)](package.json)

**[English](#english) · [Bahasa Indonesia](#bahasa-indonesia)**

<code>pnpm install && pnpm dev</code>

</div>

---

<a id="english"></a>
## English

**[Features](#en-features) · [Tutorial](#en-tutorial) · [Shortcuts](#en-shortcuts) · [Architecture](#en-architecture) · [FAQ](#en-faq)**

<a id="en-features"></a>
### Features

| Category | Technical Details |
| :--- | :--- |
| **7-Floor SQL Dungeon Campaign** | Progressive SQL missions in [src/data/levels.ts](src/data/levels.ts): Floor 1 (`SELECT *` & `WHERE`), Floor 2 (column projection), Floor 3 (`AND` multi-condition), Floor 4 (`ORDER BY DESC` & `LIMIT 1`), Floor 5 (`LIKE` / `ILIKE` pattern matching), Floor 6 (`COUNT(*)` & `AVG()` with aliases), and Floor 7 Final Boss (`INNER JOIN` across `boss_parts` and `runes`). |
| **In-Browser SQLite WASM Engine** | Powered by `sql.js` (`^1.15.1`) loading [public/sql-wasm.wasm](public/sql-wasm.wasm) in [src/lib/sqlEngine.ts](src/lib/sqlEngine.ts). Resets and seeds fresh in-memory tables per floor with zero backend server and zero SQL injection risk. |
| **Dual-Dialect Transpiler (MySQL · PostgreSQL)** | [src/lib/dialectTranspiler.ts](src/lib/dialectTranspiler.ts) translates MySQL backticks, `IFNULL()`, and `LIMIT offset, count`, as well as PostgreSQL `ILIKE` and `FETCH FIRST n ROWS ONLY`, displaying dialect translation notices in the result panel. |
| **Spellbook Editor + Auto-UPPERCASE Formatter** | [src/components/SpellbookEditor.tsx](src/components/SpellbookEditor.tsx) & [src/lib/sqlFormatter.ts](src/lib/sqlFormatter.ts) automatically uppercase 61 SQL keywords on word boundaries outside string quotes while typing, plus a one-click **Format SQL** button, line numbers, and reset control. |
| **Dual Workspace Layout** | Switch live in [src/components/Header.tsx](src/components/Header.tsx) between **Vertical** (60–63% dungeon arena top, 37–40% SQL workspace bottom) and **Horizontal** split (55% arena left, 45% SQL workspace right). |
| **Arcane Guidebook & Tiered Hints** | Slide-over drawer ([src/components/ArcaneGuidebook.tsx](src/components/ArcaneGuidebook.tsx)) with per-floor SQL theory, side-by-side MySQL vs PostgreSQL syntax tabs, one-click apply to editor, and 3 progressive hint tiers (Concept → Pattern → Full Solution). |
| **Schema Inspector & Result Mirror** | [src/components/SchemaInspector.tsx](src/components/SchemaInspector.tsx) lists active tables/columns (click any column name to insert into the editor); [src/components/ResultMirror.tsx](src/components/ResultMirror.tsx) displays execution time (`ms`), row counts, tabular output, and Indonesian educational error explanations. |
| **Procedural Web Audio & Persistence** | [src/lib/soundEffects.ts](src/lib/soundEffects.ts) synthesizes spell cast, victory fanfare, error, and click sounds via Web Audio API with zero `.mp3` files. Progress, stars, dialect, layout, and mute state persist to `localStorage` (`grimoire-of-sql-savegame`) via Zustand (`^5.0.15`). |

<a id="en-tutorial"></a>
### Tutorial & Usage

#### 1. Installation & Running Locally
Requires **Node.js 20+** and **pnpm** (`^11.20.0`, declared in `devEngines` of [package.json](package.json)).

```bash
# Clone the repository
git clone https://github.com/Asharuu/Grimoire-Of-SQL.git
cd Grimoire-Of-SQL

# Install dependencies
pnpm install

# Start the development server
pnpm dev
```

Open `http://localhost:3000` in your browser.

For a production build:
```bash
pnpm build
pnpm start
```

*(Note: `npm install && npm run dev` also works if you do not use pnpm, though `pnpm-lock.yaml` is the repository lockfile.)*

#### 2. Basic Gameplay Walkthrough
1. Launch the app and inspect **Floor 1: Gerbang Segel Kuno** (`doors` table) in the **Schema Inspector**.
2. Click any column name to append it to the **Spellbook Editor**, or type your SQL query directly — SQL keywords automatically capitalize as you press space/delimiters.
3. Press `Ctrl + Enter` (or click **Rapalkan Mantra**) to execute the query against the in-browser WASM database.
4. Check the **Result Mirror** for returned rows, execution duration, and dialect notices. When the result satisfies the quest validation rule, confetti and victory audio trigger and the next dungeon floor unlocks in the **Dungeon Map**.

#### 3. Switching Dialects, Layout, and Using Hints
- Click **MySQL** or **PostgreSQL** in the header to test dialect-specific syntax (for example, `ILIKE '%Dragon%'` on Floor 5 in PostgreSQL mode or `FETCH FIRST 1 ROWS ONLY` on Floor 4).
- Toggle **Layout Atas-Bawah** / **Layout Kiri-Kanan** in the header depending on monitor aspect ratio.
- Open **Buku Panduan** at any time to read floor theory, compare MySQL vs PostgreSQL syntax, or reveal Tier 1 → Tier 3 hints.

<a id="en-shortcuts"></a>
### Shortcuts & Configuration

| Shortcut / Control | Scope | Action |
| :--- | :--- | :--- |
| `Ctrl + Enter` / `Cmd + Enter` | Spellbook Editor | Execute SQL query (`Cast Spell`) |
| `Tab` | Spellbook Editor | Insert 2-space indentation |
| **Format SQL** button | Spellbook Editor | Uppercase all SQL keywords outside string literals |
| **Reset** button | Spellbook Editor | Restore floor starter query |
| Column click | Schema Inspector | Append clicked column name to active query |
| `localStorage["grimoire-of-sql-savegame"]` | Browser Storage | Persists `completedFloors`, `floorStars`, `dialect`, `layoutMode`, `isMuted` |

<a id="en-architecture"></a>
### Architecture & Design

```text
Grimoire-Of-SQL/
├── public/
│   └── sql-wasm.wasm                # SQLite WebAssembly binary loaded by sql.js
├── src/
│   ├── app/
│   │   ├── globals.css              # Tailwind CSS v4 styles & animations
│   │   ├── layout.tsx               # Root layout (Indonesian lang, hydration guard)
│   │   └── page.tsx                 # Dual-layout workspace & level table bootstrapper
│   ├── components/
│   │   ├── ArcaneGuidebook.tsx      # Slide-over theory, MySQL/Postgres tabs, 3-tier hints
│   │   ├── DungeonCanvas.tsx        # Monster arena, HP bar, dialogue, battle log, victory modal
│   │   ├── Header.tsx               # Floor picker, dialect toggle, layout switcher, mute button
│   │   ├── LevelSelectModal.tsx     # 7-floor unlockable dungeon map
│   │   ├── ResultMirror.tsx         # Execution metrics, result table, translated SQL errors
│   │   ├── SchemaInspector.tsx      # Collapsible table/column tree with click-to-insert
│   │   └── SpellbookEditor.tsx      # Line-numbered editor with auto-UPPERCASE SQL formatter
│   ├── data/
│   │   └── levels.ts                # 7 floor definitions, SQL DDL/DML seeds, validators
│   ├── lib/
│   │   ├── dialectTranspiler.ts     # MySQL & PostgreSQL syntax normalizer for SQLite
│   │   ├── soundEffects.ts          # Web Audio API procedural retro synthesizer
│   │   ├── sqlEngine.ts             # Singleton sql.js WASM manager & Indonesian error translator
│   │   └── sqlFormatter.ts          # Quote-aware SQL keyword auto-UPPERCASE engine (61 keywords)
│   └── store/
│       └── useGameStore.ts          # Zustand store with localStorage persistence
├── DESIGN.md                        # Original design blueprint
├── next.config.ts                   # Turbopack + webpack client fallbacks (fs/path/crypto: false)
└── package.json
```

**Key technical choices:**
- **Zero-server execution:** Every floor calls `sqlEngine.loadLevelTables()` to create a clean in-memory SQLite instance in WASM (`fs`, `path`, and `crypto` fallbacks disabled for browser builds in [next.config.ts](next.config.ts)).
- **Quote-aware formatting:** [src/lib/sqlFormatter.ts](src/lib/sqlFormatter.ts) tracks single/double quotes and skips snake_case identifiers so values like `'where is it'` or column names like `where_clause` are never altered.
- **Zero audio asset overhead:** All sound effects are synthesized procedurally using Web Audio oscillators (`triangle`, `sine`, `sawtooth`), avoiding external audio file downloads.

<a id="en-faq"></a>
### FAQ

- **Does Grimoire of SQL require a running MySQL or PostgreSQL server?**
  No. Queries run inside your browser using SQLite compiled to WebAssembly (`public/sql-wasm.wasm`), while `dialectTranspiler.ts` normalizes MySQL and PostgreSQL syntax differences.
- **Where is my progress saved?**
  In browser `localStorage` under the key `grimoire-of-sql-savegame`. Clearing site storage resets unlocked floors and stars.
- **Why is the in-game UI in Bahasa Indonesia?**
  All dungeon story dialogue, quest objectives, Arcane Guidebook explanations, and SQL error translations are authored in Bahasa Indonesia to serve Indonesian students learning SQL.
- **How is this different from `Database-Game`?**
  `Grimoire-Of-SQL` extends the base `Database-Game` codebase with real-time quote-aware SQL keyword auto-capitalization (`src/lib/sqlFormatter.ts`), a **Format SQL** toolbar action, and React hydration warning guards.

---

<a id="bahasa-indonesia"></a>
## Bahasa Indonesia

**[Fitur Utama](#id-fitur) · [Tutorial](#id-tutorial) · [Shortcut](#id-shortcut) · [Arsitektur](#id-arsitektur) · [FAQ](#id-faq)**

<a id="id-fitur"></a>
### Fitur Utama

| Kategori | Detail Teknis |
| :--- | :--- |
| **Kampanye Dungeon SQL 7 Lantai** | Misi SQL bertahap di [src/data/levels.ts](src/data/levels.ts): Lantai 1 (`SELECT *` & `WHERE`), Lantai 2 (proyeksi kolom), Lantai 3 (multi-kondisi `AND`), Lantai 4 (`ORDER BY DESC` & `LIMIT 1`), Lantai 5 (pencarian pola `LIKE` / `ILIKE`), Lantai 6 (agregasi `COUNT(*)` & `AVG()` + alias), hingga Lantai 7 Boss Final (`INNER JOIN` antara `boss_parts` dan `runes`). |
| **Engine SQLite WASM di Browser** | Menggunakan `sql.js` (`^1.15.1`) dengan berkas [public/sql-wasm.wasm](public/sql-wasm.wasm) di [src/lib/sqlEngine.ts](src/lib/sqlEngine.ts). Setiap pergantian lantai me-reset dan mengisi ulang tabel *in-memory* tanpa backend server dan tanpa risiko *SQL injection*. |
| **Dual-Dialect Transpiler (MySQL · PostgreSQL)** | [src/lib/dialectTranspiler.ts](src/lib/dialectTranspiler.ts) menerjemahkan *backtick* MySQL, `IFNULL()`, `LIMIT offset, count`, serta operator `ILIKE` dan `FETCH FIRST n ROWS ONLY` milik PostgreSQL, lengkap dengan notifikasi terjemahan di panel hasil. |
| **Spellbook Editor + Formatter Auto-UPPERCASE** | [src/components/SpellbookEditor.tsx](src/components/SpellbookEditor.tsx) & [src/lib/sqlFormatter.ts](src/lib/sqlFormatter.ts) secara otomatis mengubah 61 *keyword* SQL menjadi huruf kapital di luar tanda kutip saat mengetik, ditambah tombol **Format SQL**, nomor baris, dan tombol reset mantra. |
| **Saklar Tata Letak Ganda** | Ubah tata letak langsung dari [src/components/Header.tsx](src/components/Header.tsx) antara mode **Atas-Bawah** (60–63% arena dungeon di atas, 37–40% workspace SQL di bawah) dan **Kiri-Kanan** (55% arena di kiri, 45% workspace SQL di kanan). |
| **Arcane Guidebook & Petunjuk Bertingkat** | Panel laci samping ([src/components/ArcaneGuidebook.tsx](src/components/ArcaneGuidebook.tsx)) berisi teori SQL per lantai, perbandingan sintaks MySQL vs PostgreSQL, tombol **Terapkan ke Editor**, serta 3 tingkat petunjuk (*Clue Konsep* → *Pola Sintaks* → *Kunci Jawaban*). |
| **Schema Inspector & Cermin Hasil** | [src/components/SchemaInspector.tsx](src/components/SchemaInspector.tsx) menampilkan tabel/kolom aktif (klik nama kolom untuk menyisipkan ke editor); [src/components/ResultMirror.tsx](src/components/ResultMirror.tsx) menampilkan durasi eksekusi (`ms`), jumlah baris, tabel hasil, dan terjemahan error SQL berbahasa Indonesia. |
| **Audio Prosedural & Penyimpanan Progres** | [src/lib/soundEffects.ts](src/lib/soundEffects.ts) mensintesis efek suara mantra, kemenangan, error, dan klik langsung dengan Web Audio API tanpa file `.mp3`. Progres lantai, bintang, dialek, layout, dan status bisu tersimpan otomatis ke `localStorage` (`grimoire-of-sql-savegame`) melalui Zustand (`^5.0.15`). |

<a id="id-tutorial"></a>
### Tutorial & Cara Menggunakan

#### 1. Instalasi & Menjalankan di Lokal
Membutuhkan **Node.js 20+** dan **pnpm** (`^11.20.0`, sesuai `devEngines` di [package.json](package.json)).

```bash
# Clone repositori
git clone https://github.com/Asharuu/Grimoire-Of-SQL.git
cd Grimoire-Of-SQL

# Pasang dependensi
pnpm install

# Jalankan server pengembangan
pnpm dev
```

Buka `http://localhost:3000` di browser Anda.

Untuk *build* produksi:
```bash
pnpm build
pnpm start
```

*(Catatan: `npm install && npm run dev` juga dapat dijalankan bila Anda tidak memakai pnpm, meskipun lockfile utama repositori ini adalah `pnpm-lock.yaml`.)*

#### 2. Skenario Bermain Dasar
1. Buka aplikasi dan periksa tabel **Lantai 1: Gerbang Segel Kuno** (`doors`) pada panel **Skema Arsip Dungeon**.
2. Klik nama kolom untuk menyisipkannya ke **Konsol Spellbook**, atau ketik query SQL secara langsung — *keyword* SQL akan otomatis berubah menjadi huruf kapital saat Anda menekan spasi atau pembatas kata.
3. Tekan `Ctrl + Enter` (atau klik **Rapalkan Mantra**) untuk mengeksekusi query pada database WASM di browser.
4. Periksa **Cermin Hasil Mantra** untuk melihat baris data, waktu eksekusi, dan catatan dialek. Jika hasil sesuai syarat misi, efek konfeti dan audio kemenangan aktif serta lantai berikutnya terbuka pada **Peta Dungeon**.

#### 3. Mengganti Dialek, Tata Letak, dan Membuka Panduan
- Klik tombol **MySQL** atau **PostgreSQL** di header untuk menguji sintaks khas masing-masing dialek (misalnya `ILIKE '%Dragon%'` di Lantai 5 pada mode PostgreSQL atau `FETCH FIRST 1 ROWS ONLY` di Lantai 4).
- Klik **Layout Atas-Bawah** / **Layout Kiri-Kanan** di header sesuai kenyamanan rasio layar Anda.
- Buka **Buku Panduan** kapan saja untuk membaca teori, membandingkan sintaks MySQL vs PostgreSQL, atau membuka petunjuk Tingkat 1 s/d Tingkat 3.

<a id="id-shortcut"></a>
### Shortcut & Konfigurasi

| Shortcut / Kontrol | Lingkup | Aksi |
| :--- | :--- | :--- |
| `Ctrl + Enter` / `Cmd + Enter` | Konsol Spellbook | Jalankan query SQL (*Rapalkan Mantra*) |
| `Tab` | Konsol Spellbook | Sisipkan indentasi 2 spasi |
| Tombol **Format SQL** | Konsol Spellbook | Ubah seluruh *keyword* SQL di luar string literal menjadi UPPERCASE |
| Tombol **Reset** | Konsol Spellbook | Kembalikan query bawaan lantai aktif |
| Klik nama kolom | Skema Arsip Dungeon | Tambahkan nama kolom ke akhir query di editor |
| `localStorage["grimoire-of-sql-savegame"]` | Penyimpanan Browser | Menyimpan `completedFloors`, `floorStars`, `dialect`, `layoutMode`, `isMuted` |

<a id="id-arsitektur"></a>
### Arsitektur & Desain

Struktur kode utama berada di bawah `src/` dengan pemisahan tanggung jawab:
- **Eksekusi tanpa server:** Setiap lantai memanggil `sqlEngine.loadLevelTables()` untuk membuat instance SQLite *in-memory* baru dari [public/sql-wasm.wasm](public/sql-wasm.wasm) (fallback `fs`, `path`, dan `crypto` dinonaktifkan pada sisi klien di [next.config.ts](next.config.ts)).
- **Formatter sadar tanda kutip:** [src/lib/sqlFormatter.ts](src/lib/sqlFormatter.ts) memantau tanda petik tunggal/ganda serta mengabaikan identifier ber-garis bawah (`snake_case`) sehingga nilai string seperti `'where is it'` atau nama kolom tidak berubah.
- **Nol aset audio eksternal:** Seluruh efek suara disintesis secara prosedural dengan Web Audio API (`triangle`, `sine`, `sawtooth`) di [src/lib/soundEffects.ts](src/lib/soundEffects.ts).

<a id="id-faq"></a>
### FAQ

- **Apakah Grimoire of SQL membutuhkan server MySQL atau PostgreSQL lokal?**
  Tidak. Seluruh query berjalan langsung di browser melalui SQLite WebAssembly (`public/sql-wasm.wasm`), sementara `dialectTranspiler.ts` menormalisasi perbedaan sintaks MySQL dan PostgreSQL.
- **Di mana progres permainan saya disimpan?**
  Di `localStorage` browser dengan kunci `grimoire-of-sql-savegame`. Menghapus data situs di browser akan mereset progres lantai dan bintang.
- **Mengapa antarmuka dalam game berbahasa Indonesia?**
  Seluruh dialog narasi dungeon, misi, isi Arcane Guidebook, dan pesan error SQL edukatif ditulis dalam Bahasa Indonesia untuk membantu pelajar dan mahasiswa Indonesia belajar SQL.
- **Apa bedanya repositori ini dengan `Database-Game`?**
  `Grimoire-Of-SQL` merupakan versi lanjutan dari `Database-Game` yang menambahkan formatter otomatis huruf kapital untuk *keyword* SQL (`src/lib/sqlFormatter.ts`), tombol **Format SQL** di editor, serta penanganan `suppressHydrationWarning`.

---

<p align="center"><em>“Learn relational SQL by executing real queries inside a zero-backend browser sandbox.”</em></p>

## License

ISC — see [package.json](package.json).
