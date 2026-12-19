export interface ColumnDef {
  name: string;
  type: string;
  description?: string;
}

export interface TableDef {
  name: string;
  columns: ColumnDef[];
  seedSql: string;
}

export interface GuidebookContent {
  theory: string;
  mysqlSyntax: string;
  postgresSyntax: string;
  dialectNotes: string;
  hints: [string, string, string]; // Hint 1: Clue, Hint 2: Pattern, Hint 3: Full Solution
}

export interface LevelDef {
  id: number;
  chapter: number;
  title: string;
  subtitle: string;
  monsterName: string;
  monsterEmoji: string;
  monsterHp: number;
  monsterMaxHp: number;
  dialogue: string;
  questObjective: string;
  tables: TableDef[];
  starterQuery: string;
  solutionQuery: string;
  validateResult: (rows: Record<string, any>[], rawQuery: string) => { success: boolean; message: string };
  guidebook: GuidebookContent;
}

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    chapter: 1,
    title: "Lantai 1: Gerbang Segel Kuno",
    subtitle: "The Forgotten Gateway — Dasar Mantra SELECT",
    monsterName: "Pintu Batu Bertatahkan Runes",
    monsterEmoji: "🚪",
    monsterHp: 100,
    monsterMaxHp: 100,
    dialogue: "Selamat datang di Dungeon of Relatia, Petualang! Gerbang besar ini terkunci oleh segel sihir kuno. Gunakan mantra pencarian untuk memeriksa tabel 'doors' dan temukan pintu yang statusnya 'OPEN'!",
    questObjective: "Tampilkan seluruh data pintu dari tabel 'doors' yang memiliki status 'OPEN'.",
    tables: [
      {
        name: "doors",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "VARCHAR" },
          { name: "status", type: "VARCHAR" },
          { name: "runes_required", type: "INT" },
        ],
        seedSql: `
          CREATE TABLE doors (id INT, name VARCHAR(50), status VARCHAR(20), runes_required INT);
          INSERT INTO doors VALUES (1, 'Gerbang Besi Neraka', 'LOCKED', 5);
          INSERT INTO doors VALUES (2, 'Pintu Portal Arcane', 'SEALED', 10);
          INSERT INTO doors VALUES (3, 'Gerbang Batu Kuno', 'OPEN', 0);
          INSERT INTO doors VALUES (4, 'Pintu Rahasia Bayangan', 'LOCKED', 3);
        `,
      },
    ],
    starterQuery: "SELECT * FROM doors;",
    solutionQuery: "SELECT * FROM doors WHERE status = 'OPEN';",
    validateResult: (rows) => {
      if (!rows || rows.length === 0) {
        return { success: false, message: "Mantra tidak mengembalikan baris data apapun! Pastikan kondisinya benar." };
      }
      if (rows.length === 1 && (rows[0].status === 'OPEN' || rows[0].id === 3)) {
        return { success: true, message: "✨ Gerbang Batu Kuno terbuka dengan suara gemuruh! Segel lantai 1 terlepas!" };
      }
      return { success: false, message: "Kamu masih menampilkan pintu yang terkunci! Gunakan WHERE status = 'OPEN'." };
    },
    guidebook: {
      theory: "Mantra `SELECT` digunakan untuk membaca dan mengambil data dari buku arsip (tabel). Tanda bintang `*` berarti mengambil semua kolom. Klausa `WHERE` adalah filter mantra untuk menyaring hanya baris yang memenuhi syarat tertentu.",
      mysqlSyntax: "SELECT * FROM doors WHERE status = 'OPEN';",
      postgresSyntax: "SELECT * FROM doors WHERE status = 'OPEN';",
      dialectNotes: "Di kedua dialek (MySQL & PostgreSQL), teks atau string selalu dibungkus dengan tanda petik tunggal ('...'). Jangan gunakan tanda petik ganda untuk nilai data.",
      hints: [
        "💡 Periksa dulu isi tabel dengan menjalankan 'SELECT * FROM doors;' untuk melihat status tiap pintu.",
        "🗝️ Tambahkan filter di akhir query menggunakan: WHERE status = 'OPEN'",
        "📜 Mantra lengkap: SELECT * FROM doors WHERE status = 'OPEN';",
      ],
    },
  },
  {
    id: 2,
    chapter: 1,
    title: "Lantai 2: Membaca Status Musuh",
    subtitle: "Scouting the Shadows — Memilih Kolom Spesifik",
    monsterName: "Kawanan Shadow Bats",
    monsterEmoji: "🦇",
    monsterHp: 120,
    monsterMaxHp: 120,
    dialogue: "Waspada! Ruangan ini dipenuhi kelelawar bayangan yang bergerak cepat. Jangan buang energimu membaca semua atribut mereka! Rapalkan mantra proyeksi untuk hanya mengambil kolom 'name' dan 'hp' dari tabel 'monsters'!",
    questObjective: "Tampilkan HANYA kolom 'name' dan 'hp' dari tabel 'monsters'.",
    tables: [
      {
        name: "monsters",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "VARCHAR" },
          { name: "element", type: "VARCHAR" },
          { name: "hp", type: "INT" },
          { name: "danger_level", type: "VARCHAR" },
        ],
        seedSql: `
          CREATE TABLE monsters (id INT, name VARCHAR(50), element VARCHAR(20), hp INT, danger_level VARCHAR(20));
          INSERT INTO monsters VALUES (1, 'Shadow Bat', 'Dark', 25, 'Low');
          INSERT INTO monsters VALUES (2, 'Flame Imp', 'Fire', 45, 'Medium');
          INSERT INTO monsters VALUES (3, 'Cave Troll', 'Earth', 120, 'High');
          INSERT INTO monsters VALUES (4, 'Frost Sprite', 'Ice', 30, 'Low');
        `,
      },
    ],
    starterQuery: "SELECT * FROM monsters;",
    solutionQuery: "SELECT name, hp FROM monsters;",
    validateResult: (rows) => {
      if (!rows || rows.length === 0) {
        return { success: false, message: "Data monster tidak ditemukan!" };
      }
      const firstRow = rows[0];
      const keys = Object.keys(firstRow);
      if (keys.length === 2 && keys.includes("name") && keys.includes("hp")) {
        return { success: true, message: "⚡ Titik vital kelelawar bayangan terdeteksi! Serangan manamu mengenai sasaran tepat!" };
      }
      return { success: false, message: "Kamu masih mengambil kolom lain! Pastikan HANYA memilih kolom 'name' dan 'hp' (bukan SELECT *)." };
    },
    guidebook: {
      theory: "Daripada selalu memanggil seluruh kolom dengan `*` (yang memboroskan tenaga mana/memori), seorang Mage yang bijak hanya memilih kolom yang diperlukan dengan menuliskan nama kolom dipisahkan tanda koma: `SELECT kolom1, kolom2 FROM nama_tabel;`.",
      mysqlSyntax: "SELECT name, hp FROM monsters;",
      postgresSyntax: "SELECT name, hp FROM monsters;",
      dialectNotes: "Urutan kolom di hasil query akan persis mengikuti urutan yang kamu tuliskan setelah kata kunci SELECT.",
      hints: [
        "💡 Ganti simbol bintang (*) dengan nama-nama kolom yang ingin kamu intip.",
        "🗝️ Pisahkan kedua kolom dengan tanda koma: name, hp",
        "📜 Mantra lengkap: SELECT name, hp FROM monsters;",
      ],
    },
  },
  {
    id: 3,
    chapter: 1,
    title: "Lantai 3: Kutukan Elemen Api",
    subtitle: "Chamber of Weakness — Multi-Kondisi dengan AND",
    monsterName: "Flame Golem Mini-Boss",
    monsterEmoji: "🔥",
    monsterHp: 200,
    monsterMaxHp: 200,
    dialogue: "Ruangan ini membara! Sesosok Golem Api menjaga lorong. Monster ini hanya bisa dipadamkan jika kamu menemukan monster berelemen 'Fire' yang memiliki kelemahan 'Ice' untuk mengaktifkan reaksi kristal es!",
    questObjective: "Cari data monster dari tabel 'monsters' yang memiliki 'element' = 'Fire' DAN 'weakness' = 'Ice'.",
    tables: [
      {
        name: "monsters",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "VARCHAR" },
          { name: "element", type: "VARCHAR" },
          { name: "hp", type: "INT" },
          { name: "weakness", type: "VARCHAR" },
        ],
        seedSql: `
          CREATE TABLE monsters (id INT, name VARCHAR(50), element VARCHAR(20), hp INT, weakness VARCHAR(20));
          INSERT INTO monsters VALUES (1, 'Flame Golem', 'Fire', 200, 'Ice');
          INSERT INTO monsters VALUES (2, 'Magma Slime', 'Fire', 40, 'Water');
          INSERT INTO monsters VALUES (3, 'Ice Serpent', 'Ice', 90, 'Fire');
          INSERT INTO monsters VALUES (4, 'Rock Crab', 'Earth', 150, 'Wind');
        `,
      },
    ],
    starterQuery: "SELECT * FROM monsters WHERE element = 'Fire';",
    solutionQuery: "SELECT * FROM monsters WHERE element = 'Fire' AND weakness = 'Ice';",
    validateResult: (rows) => {
      if (!rows || rows.length === 0) {
        return { success: false, message: "Tidak ada data yang cocok dengan kriteriamu!" };
      }
      if (rows.length === 1 && rows[0].name === "Flame Golem") {
        return { success: true, message: "❄️ Mantra badai salju membekukan inti api Golem! Ruangan mendingin seketika!" };
      }
      return { success: false, message: "Kamu masih menyertakan monster lain! Pastikan element = 'Fire' DAN weakness = 'Ice'." };
    },
    guidebook: {
      theory: "Operator `AND` memungkinkan kita menggabungkan dua atau lebih kondisi dalam klausa `WHERE`. Suatu baris data hanya akan terpilih jika SEMUA kondisi yang dihubungkan dengan `AND` bernilai benar (True).",
      mysqlSyntax: "SELECT * FROM monsters WHERE element = 'Fire' AND weakness = 'Ice';",
      postgresSyntax: "SELECT * FROM monsters WHERE element = 'Fire' AND weakness = 'Ice';",
      dialectNotes: "Di PostgreSQL, pencarian teks sangat peka huruf besar-kecil (case-sensitive). Kata 'Fire' tidak sama dengan 'fire'. Di MySQL konfigurasi default umumnya case-insensitive.",
      hints: [
        "💡 Hubungkan dua syarat menggunakan kata penghubung AND.",
        "🗝️ Pola: WHERE element = 'Fire' AND weakness = 'Ice'",
        "📜 Mantra lengkap: SELECT * FROM monsters WHERE element = 'Fire' AND weakness = 'Ice';",
      ],
    },
  },
  {
    id: 4,
    chapter: 2,
    title: "Lantai 4: Peti Harta Sang Raja Tamak",
    subtitle: "The Vault of Greed — Pengurutan & Batasan (ORDER BY & LIMIT)",
    monsterName: "Peti Harta Karun Bertuah",
    monsterEmoji: "📦",
    monsterHp: 150,
    monsterMaxHp: 150,
    dialogue: "Lihat peti-peti emas ini! Tapi waspadalah, salah satunya adalah Monster Mimic yang siap menggigit tanganmu! Temukan peti yang BUKAN mimic (is_mimic = 0), urutkan berdasarkan jumlah 'gold_coins' terbanyak, dan ambil HANYA 1 peti teratas!",
    questObjective: "Tampilkan 1 baris peti dari tabel 'chests' yang 'is_mimic' bernilai 0, diurutkan dari 'gold_coins' terbesar (DESC), dibatasi hanya 1 peti teratas.",
    tables: [
      {
        name: "chests",
        columns: [
          { name: "id", type: "INT" },
          { name: "chest_code", type: "VARCHAR" },
          { name: "gold_coins", type: "INT" },
          { name: "is_mimic", type: "INT" },
          { name: "gem_type", type: "VARCHAR" },
        ],
        seedSql: `
          CREATE TABLE chests (id INT, chest_code VARCHAR(20), gold_coins INT, is_mimic INT, gem_type VARCHAR(20));
          INSERT INTO chests VALUES (1, 'CHEST-ALPHA', 350, 0, 'Ruby');
          INSERT INTO chests VALUES (2, 'CHEST-BETA', 9999, 1, 'Cursed Skull');
          INSERT INTO chests VALUES (3, 'CHEST-GAMMA', 850, 0, 'Diamond');
          INSERT INTO chests VALUES (4, 'CHEST-DELTA', 120, 0, 'Sapphire');
        `,
      },
    ],
    starterQuery: "SELECT * FROM chests;",
    solutionQuery: "SELECT * FROM chests WHERE is_mimic = 0 ORDER BY gold_coins DESC LIMIT 1;",
    validateResult: (rows) => {
      if (!rows || rows.length === 0) {
        return { success: false, message: "Peti tidak ditemukan!" };
      }
      if (rows.length === 1 && rows[0].chest_code === "CHEST-GAMMA" && rows[0].gold_coins === 850) {
        return { success: true, message: "💎 Peti CHEST-GAMMA terbuka! Kamu mendapatkan 850 keping emas dan sebuah Diamond!" };
      }
      if (rows.some(r => r.is_mimic === 1)) {
        return { success: false, message: "Awas! Kamu membuka peti Mimic terkutuk! Jangan lupa saring dengan WHERE is_mimic = 0." };
      }
      return { success: false, message: "Pastikan mengurutkan dari emas terbanyak (ORDER BY gold_coins DESC) dan batasi 1 baris saja (LIMIT 1)." };
    },
    guidebook: {
      theory: "`ORDER BY nama_kolom DESC` mengurutkan baris dari nilai terbesar ke terkecil (Descending). `LIMIT n` membatasi agar mantra hanya mengembalikan sebanyak `n` baris teratas.",
      mysqlSyntax: "SELECT * FROM chests WHERE is_mimic = 0 ORDER BY gold_coins DESC LIMIT 1;",
      postgresSyntax: "SELECT * FROM chests WHERE is_mimic = 0 ORDER BY gold_coins DESC LIMIT 1;",
      dialectNotes: "Di PostgreSQL kamu juga bisa menggunakan standar ANSI: 'FETCH FIRST 1 ROWS ONLY', namun sintaks 'LIMIT 1' didukung penuh di kedua dialek!",
      hints: [
        "💡 Filter dulu peti yang aman dengan 'WHERE is_mimic = 0'.",
        "🗝️ Tambahkan urutan menurun 'ORDER BY gold_coins DESC' lalu 'LIMIT 1' di akhir query.",
        "📜 Mantra lengkap: SELECT * FROM chests WHERE is_mimic = 0 ORDER BY gold_coins DESC LIMIT 1;",
      ],
    },
  },
  {
    id: 5,
    chapter: 2,
    title: "Lantai 5: Gulungan Sihir Berpola Naga",
    subtitle: "The Crypt of Rune Names — Pencarian Pola String (LIKE)",
    monsterName: "Arcane Guardian Dragon",
    monsterEmoji: "🐉",
    monsterHp: 250,
    monsterMaxHp: 250,
    dialogue: "Penjaga naga kuno menghadang! Kulit sisiknya hanya bisa ditembus oleh gulungan sihir bertuah naga. Temukan semua gulungan di tabel 'scrolls' yang memiliki kata 'Dragon' pada judulnya ('title')!",
    questObjective: "Tampilkan semua data gulungan dari tabel 'scrolls' yang judulnya ('title') mengandung kata 'Dragon' menggunakan operator LIKE.",
    tables: [
      {
        name: "scrolls",
        columns: [
          { name: "id", type: "INT" },
          { name: "title", type: "VARCHAR" },
          { name: "mana_cost", type: "INT" },
          { name: "spell_type", type: "VARCHAR" },
        ],
        seedSql: `
          CREATE TABLE scrolls (id INT, title VARCHAR(50), mana_cost INT, spell_type VARCHAR(20));
          INSERT INTO scrolls VALUES (1, 'Scroll of Fireball', 30, 'Attack');
          INSERT INTO scrolls VALUES (2, 'Ancient Dragon Roar', 85, 'Buff');
          INSERT INTO scrolls VALUES (3, 'Lightning Bolt', 45, 'Attack');
          INSERT INTO scrolls VALUES (4, 'Dragon Scale Shield', 60, 'Defense');
          INSERT INTO scrolls VALUES (5, 'Healing Wind', 20, 'Support');
        `,
      },
    ],
    starterQuery: "SELECT * FROM scrolls;",
    solutionQuery: "SELECT * FROM scrolls WHERE title LIKE '%Dragon%';",
    validateResult: (rows) => {
      if (!rows || rows.length === 0) {
        return { success: false, message: "Tidak ada gulungan sihir yang ditemukan!" };
      }
      if (rows.length === 2 && rows.every(r => r.title.includes("Dragon"))) {
        return { success: true, message: "⚡ Gulungan 'Ancient Dragon Roar' & 'Dragon Scale Shield' bersinar terang! Aura naga tunduk padamu!" };
      }
      return { success: false, message: "Hasil harus memuat tepat 2 gulungan naga. Gunakan: WHERE title LIKE '%Dragon%'" };
    },
    guidebook: {
      theory: "Operator `LIKE` digunakan untuk mencari pola teks tertentu. Simbol persen (`%`) bertindak sebagai wildcard yang mewakili nol, satu, atau banyak karakter sembarang.",
      mysqlSyntax: "SELECT * FROM scrolls WHERE title LIKE '%Dragon%';",
      postgresSyntax: "SELECT * FROM scrolls WHERE title ILIKE '%Dragon%'; -- (ILIKE untuk case-insensitive)",
      dialectNotes: "Perbedaan Faksi Khas: Di PostgreSQL tersedia operator 'ILIKE' yang otomatis mengabaikan huruf besar/kecil. Di MySQL operator 'LIKE' secara default sudah case-insensitive.",
      hints: [
        "💡 Letakkan tanda persen (%) di awal dan di akhir kata 'Dragon'.",
        "🗝️ Gunakan: WHERE title LIKE '%Dragon%'",
        "📜 Mantra lengkap: SELECT * FROM scrolls WHERE title LIKE '%Dragon%';",
      ],
    },
  },
  {
    id: 6,
    chapter: 2,
    title: "Lantai 6: Sensus Pasukan Goblin",
    subtitle: "The Altar of Counting — Fungsi Agregasi (COUNT & AVG)",
    monsterName: "Goblin War Chief",
    monsterEmoji: "👺",
    monsterHp: 220,
    monsterMaxHp: 220,
    dialogue: "Pasukan goblin berkerumun di aula! Sebelum kita melancarkan serangan balasan, gunakan mantra agregasi untuk menghitung total goblin yang ada ('total_goblins') dan rata-rata kekuatan mereka ('avg_power') dari tabel 'goblins'!",
    questObjective: "Hitung jumlah baris goblin sebagai 'total_goblins' dan rata-rata kekuatan ('power') sebagai 'avg_power' dari tabel 'goblins'.",
    tables: [
      {
        name: "goblins",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "VARCHAR" },
          { name: "tribe", type: "VARCHAR" },
          { name: "power", type: "INT" },
        ],
        seedSql: `
          CREATE TABLE goblins (id INT, name VARCHAR(50), tribe VARCHAR(20), power INT);
          INSERT INTO goblins VALUES (1, 'Grik Ironfang', 'Redfang', 40);
          INSERT INTO goblins VALUES (2, 'Snarl Bonechewer', 'Redfang', 55);
          INSERT INTO goblins VALUES (3, 'Krag the Skulker', 'Shadow', 35);
          INSERT INTO goblins VALUES (4, 'Zog Skullcrusher', 'Redfang', 70);
        `,
      },
    ],
    starterQuery: "SELECT * FROM goblins;",
    solutionQuery: "SELECT COUNT(*) AS total_goblins, AVG(power) AS avg_power FROM goblins;",
    validateResult: (rows) => {
      if (!rows || rows.length === 0) {
        return { success: false, message: "Hasil agregasi kosong!" };
      }
      const firstRow = rows[0];
      const countVal = Object.values(firstRow)[0];
      const avgVal = Object.values(firstRow)[1];
      if (Number(countVal) === 4 && Math.round(Number(avgVal)) === 50) {
        return { success: true, message: "📊 Analisis taktik selesai! Terdeteksi 4 goblin dengan rata-rata kekuatan 50. Strategi serangan tersusun!" };
      }
      return { success: false, message: "Gunakan fungsi COUNT(*) dan AVG(power) pada klausa SELECT!" };
    },
    guidebook: {
      theory: "Fungsi Agregat merangkum banyak baris data menjadi satu nilai ringkasan. `COUNT(*)` menghitung jumlah baris data, dan `AVG(nama_kolom)` menghitung rata-rata nilai numerik. Kita bisa memberi nama alias kolom dengan kata kunci `AS nama_alias`.",
      mysqlSyntax: "SELECT COUNT(*) AS total_goblins, AVG(power) AS avg_power FROM goblins;",
      postgresSyntax: "SELECT COUNT(*) AS total_goblins, AVG(power) AS avg_power FROM goblins;",
      dialectNotes: "Fungsi agregat standar (COUNT, AVG, SUM, MIN, MAX) memiliki nama dan perilaku yang 100% sama di MySQL maupun PostgreSQL.",
      hints: [
        "💡 Jangan panggil kolom name, panggil fungsi COUNT(*) dan AVG(power).",
        "🗝️ Berikan alias agar jelas: SELECT COUNT(*) AS total_goblins, AVG(power) AS avg_power FROM goblins;",
        "📜 Mantra lengkap: SELECT COUNT(*) AS total_goblins, AVG(power) AS avg_power FROM goblins;",
      ],
    },
  },
  {
    id: 7,
    chapter: 3,
    title: "Lantai 7: Puncak Aliansi Arcane (BOSS FINAL)",
    subtitle: "The Grand Nexus — Kekuatan Penggabungan Dua Tabel (INNER JOIN)",
    monsterName: "Arch-Lich Malakor (Final Boss)",
    monsterEmoji: "☠️",
    monsterHp: 500,
    monsterMaxHp: 500,
    dialogue: "INI DIA! Arch-Lich Malakor melayang di atas altar nexus! Tubuhnya dilindungi oleh 3 segel rune magis dari dimensi lain. Gabungkan tabel 'boss_parts' dengan tabel 'runes' menggunakan INNER JOIN (berdasarkan boss_parts.rune_id = runes.id) untuk menyingkap nama bagian tubuh ('part_name') beserta mantra penangkalnya ('counter_spell')!",
    questObjective: "Lakukan INNER JOIN antara 'boss_parts' dan 'runes' pada kolom 'rune_id = runes.id'. Tampilkan kolom 'part_name' dan 'counter_spell'.",
    tables: [
      {
        name: "boss_parts",
        columns: [
          { name: "id", type: "INT" },
          { name: "part_name", type: "VARCHAR" },
          { name: "rune_id", type: "INT" },
          { name: "shield_hp", type: "INT" },
        ],
        seedSql: `
          CREATE TABLE boss_parts (id INT, part_name VARCHAR(50), rune_id INT, shield_hp INT);
          INSERT INTO boss_parts VALUES (1, 'Mahkota Kematian', 101, 100);
          INSERT INTO boss_parts VALUES (2, 'Jubah Jiwa Tersiksa', 102, 150);
          INSERT INTO boss_parts VALUES (3, 'Tongkat Bayangan Kuno', 103, 120);
        `,
      },
      {
        name: "runes",
        columns: [
          { name: "id", type: "INT" },
          { name: "element", type: "VARCHAR" },
          { name: "counter_spell", type: "VARCHAR" },
        ],
        seedSql: `
          CREATE TABLE runes (id INT, element VARCHAR(20), counter_spell VARCHAR(50));
          INSERT INTO runes VALUES (101, 'Necrotic', 'Holy Nova');
          INSERT INTO runes VALUES (102, 'Dark Void', 'Solar Flare');
          INSERT INTO runes VALUES (103, 'Chaos Arc', 'Purifying Light');
          INSERT INTO runes VALUES (104, 'Dormant Frost', 'Inferno Blast');
        `,
      },
    ],
    starterQuery: "SELECT * FROM boss_parts;",
    solutionQuery: "SELECT boss_parts.part_name, runes.counter_spell FROM boss_parts INNER JOIN runes ON boss_parts.rune_id = runes.id;",
    validateResult: (rows) => {
      if (!rows || rows.length === 0) {
        return { success: false, message: "Hasil penggabungan tabel kosong!" };
      }
      if (rows.length === 3 && rows[0].part_name && rows[0].counter_spell) {
        return { success: true, message: "⚔️ BOOM! Holy Nova, Solar Flare, dan Purifying Light menghancurkan seluruh segel! Arch-Lich Malakor musnah! Kamu telah menamatkan Grimoire of SQL!" };
      }
      return { success: false, message: "Pastikan menggabungkan boss_parts dengan runes (ON boss_parts.rune_id = runes.id) dan memilih kolom part_name serta counter_spell!" };
    },
    guidebook: {
      theory: "`INNER JOIN` adalah mantra pamungkas relasional untuk menyatukan baris-baris dari dua tabel yang memiliki hubungan keterkaitan data (Foreign Key). Klausa `ON` menentukan kolom penghubung kesamaan antara kedua tabel.",
      mysqlSyntax: "SELECT boss_parts.part_name, runes.counter_spell FROM boss_parts INNER JOIN runes ON boss_parts.rune_id = runes.id;",
      postgresSyntax: "SELECT boss_parts.part_name, runes.counter_spell FROM boss_parts INNER JOIN runes ON boss_parts.rune_id = runes.id;",
      dialectNotes: "Sintaks INNER JOIN adalah standar ANSI SQL murni yang berlaku sama di MySQL, PostgreSQL, Oracle, SQLite, dan SQL Server.",
      hints: [
        "💡 Hubungkan boss_parts ke runes dengan: INNER JOIN runes ON boss_parts.rune_id = runes.id",
        "🗝️ Pilih kolom: SELECT boss_parts.part_name, runes.counter_spell FROM ...",
        "📜 Mantra lengkap: SELECT boss_parts.part_name, runes.counter_spell FROM boss_parts INNER JOIN runes ON boss_parts.rune_id = runes.id;",
      ],
    },
  },
];
