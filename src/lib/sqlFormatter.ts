/**
 * Utility untuk mengenali kata kunci SQL bawaan dan mengubahnya menjadi UPPERCASE
 * secara otomatis saat pengguna menekan tombol spasi atau pembatas kata lainnya.
 */

export const SQL_KEYWORDS = new Set([
  'SELECT',
  'FROM',
  'WHERE',
  'AND',
  'OR',
  'NOT',
  'ORDER',
  'BY',
  'GROUP',
  'HAVING',
  'LIMIT',
  'OFFSET',
  'AS',
  'JOIN',
  'INNER',
  'LEFT',
  'RIGHT',
  'FULL',
  'CROSS',
  'OUTER',
  'ON',
  'INSERT',
  'INTO',
  'UPDATE',
  'SET',
  'DELETE',
  'VALUES',
  'LIKE',
  'ILIKE',
  'IS',
  'NULL',
  'IN',
  'BETWEEN',
  'DISTINCT',
  'DESC',
  'ASC',
  'COUNT',
  'AVG',
  'SUM',
  'MAX',
  'MIN',
  'CASE',
  'WHEN',
  'THEN',
  'ELSE',
  'END',
  'TABLE',
  'CREATE',
  'DROP',
  'ALTER',
  'UNION',
  'ALL',
  'EXISTS',
  'COALESCE',
  'IFNULL',
  'CONCAT',
  'TRUE',
  'FALSE',
]);

/**
 * Mengecek apakah posisi kursor saat ini berada di dalam tanda petik ('...' atau "...")
 */
export function isInsideQuotes(textBeforeCursor: string): boolean {
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < textBeforeCursor.length; i++) {
    const ch = textBeforeCursor[i];
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
    }
  }

  return inSingle || inDouble;
}

/**
 * Memeriksa apakah kata tepat sebelum kursor adalah keyword SQL murni yang baru saja
 * dipisahkan oleh spasi / pembatas kata, lalu mengubahnya menjadi huruf kapital.
 */
export function formatKeywordOnBoundary(
  value: string,
  cursorPos: number
): { newValue: string; newCursor: number; changed: boolean } {
  const textBefore = value.slice(0, cursorPos);

  // Jangan ubah jika berada di dalam string kutip (misal: 'where is it')
  if (isInsideQuotes(textBefore)) {
    return { newValue: value, newCursor: cursorPos, changed: false };
  }

  // Cari pola: [karakter non-word/awal] + [kata alfabetik utuh tanpa underscore] + [spasi/pembatas]
  // Catatan: jika ada underscore (misal: where_clause), itu adalah identifier dan tidak diubah.
  const match = textBefore.match(/(?:^|[^a-zA-Z0-9_])([a-zA-Z]+)([\s;(),]+)$/);

  if (match) {
    const token = match[1];
    const delimiters = match[2];
    const upper = token.toUpperCase();

    // Pastikan token adalah keyword SQL resmi dan belum uppercase
    if (SQL_KEYWORDS.has(upper) && token !== upper) {
      const tokenStart = cursorPos - delimiters.length - token.length;
      const tokenEnd = cursorPos - delimiters.length;

      const newValue = value.slice(0, tokenStart) + upper + value.slice(tokenEnd);
      return { newValue, newCursor: cursorPos, changed: true };
    }
  }

  return { newValue: value, newCursor: cursorPos, changed: false };
}

/**
 * Memformat seluruh teks query dengan mengkapitalkan semua keyword SQL yang ada di luar string literal.
 */
export function formatAllSqlKeywords(sql: string): string {
  // Regex untuk memisahkan string literal dari token biasa
  const parts = sql.split(/('(?:''|[^'])*'|"(?:""|[^"])*")/g);

  return parts
    .map((part, idx) => {
      // Jika indeks ganjil, ini adalah string literal yang dibungkus tanda kutip -> biarkan apa adanya
      if (idx % 2 === 1) return part;

      // Jika di luar string, ganti keyword yang berdiri sendiri (word boundary)
      return part.replace(/\b([a-zA-Z]+)\b/g, (word) => {
        const upper = word.toUpperCase();
        return SQL_KEYWORDS.has(upper) ? upper : word;
      });
    })
    .join('');
}
