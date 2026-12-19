/**
 * Transpiler ringan di sisi klien untuk mendukung perbedaan sintaks dialek MySQL & PostgreSQL
 * agar keduanya dieksekusi secara mulus pada in-browser SQLite WASM engine.
 */
export function normalizeQueryForEngine(query: string, dialect: 'mysql' | 'postgres'): { normalized: string; notices: string[] } {
  let q = query.trim();
  const notices: string[] = [];

  // Hilangkan titik koma trailing untuk pemrosesan bersih jika ada ganda
  if (q.endsWith(';')) {
    q = q.slice(0, -1);
  }

  if (dialect === 'mysql') {
    // 1. Dukungan backtick MySQL (`tabel` / `kolom`) -> ganti ke "tabel" atau tanpa kutip
    if (q.includes('`')) {
      q = q.replace(/`([^`]+)`/g, '"$1"');
      notices.push("Menerapkan standar backtick MySQL.");
    }

    // 2. Fungsi IFNULL(a, b) -> COALESCE(a, b)
    if (/IFNULL\s*\(/i.test(q)) {
      q = q.replace(/IFNULL\s*\(/gi, 'COALESCE(');
      notices.push("Menerjemahkan fungsi khas MySQL 'IFNULL()' ke 'COALESCE()'.");
    }

    // 3. Pola LIMIT offset, count -> LIMIT count OFFSET offset
    const limitOffsetMatch = q.match(/LIMIT\s+(\d+)\s*,\s*(\d+)/i);
    if (limitOffsetMatch) {
      const offset = limitOffsetMatch[1];
      const count = limitOffsetMatch[2];
      q = q.replace(/LIMIT\s+\d+\s*,\s*\d+/i, `LIMIT ${count} OFFSET ${offset}`);
      notices.push("Menyelaraskan pola 'LIMIT offset, count' khas MySQL.");
    }
  } else if (dialect === 'postgres') {
    // 1. Operator ILIKE di PostgreSQL -> SQLite LIKE secara default sudah case-insensitive untuk karakter ASCII
    if (/ILIKE/i.test(q)) {
      q = q.replace(/\bILIKE\b/gi, 'LIKE');
      notices.push("Menerjemahkan operator 'ILIKE' PostgreSQL.");
    }

    // 2. FETCH FIRST n ROWS ONLY -> LIMIT n
    const fetchMatch = q.match(/FETCH\s+FIRST\s+(\d+)\s+ROWS?\s+ONLY/i);
    if (fetchMatch) {
      const n = fetchMatch[1];
      q = q.replace(/FETCH\s+FIRST\s+\d+\s+ROWS?\s+ONLY/i, `LIMIT ${n}`);
      notices.push("Menerjemahkan klausa ANSI/PostgreSQL 'FETCH FIRST ROWS ONLY' ke 'LIMIT'.");
    }
  }

  return { normalized: q + ';', notices };
}
