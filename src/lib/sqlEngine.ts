import initSqlJs, { Database, SqlJsStatic } from 'sql.js';
import { TableDef } from '@/data/levels';
import { normalizeQueryForEngine } from './dialectTranspiler';

export interface QueryExecutionResult {
  success: boolean;
  columns: string[];
  rows: Record<string, any>[];
  executionTimeMs: number;
  notices: string[];
  error?: string;
  rawCount?: number;
}

class SqlEngine {
  private SQL: SqlJsStatic | null = null;
  private db: Database | null = null;
  private isInitializing: boolean = false;

  public async initialize(): Promise<void> {
    if (this.SQL) return;
    if (typeof window === 'undefined') return;

    if (this.isInitializing) {
      while (this.isInitializing) {
        await new Promise((r) => setTimeout(r, 50));
      }
      return;
    }

    this.isInitializing = true;
    try {
      this.SQL = await initSqlJs({
        locateFile: () => '/sql-wasm.wasm',
      });
    } catch (err) {
      console.error('Gagal memuat SQLite WASM:', err);
      throw err;
    } finally {
      this.isInitializing = false;
    }
  }

  public async loadLevelTables(tables: TableDef[]): Promise<void> {
    await this.initialize();
    if (!this.SQL) throw new Error('SQL Engine belum siap.');

    if (this.db) {
      try {
        this.db.close();
      } catch (e) {
        // Abaikan jika sudah tertutup
      }
    }

    this.db = new this.SQL.Database();

    for (const table of tables) {
      try {
        this.db.run(table.seedSql);
      } catch (err: any) {
        console.error(`Gagal membuat tabel ${table.name}:`, err);
        throw new Error(`Gagal menginisialisasi tabel ${table.name}: ${err?.message || err}`);
      }
    }
  }

  public execute(query: string, dialect: 'mysql' | 'postgres'): QueryExecutionResult {
    if (!this.db) {
      return {
        success: false,
        columns: [],
        rows: [],
        executionTimeMs: 0,
        notices: [],
        error: 'Database dungeon belum diinisialisasi.',
      };
    }

    const { normalized, notices } = normalizeQueryForEngine(query, dialect);
    const startTime = performance.now();

    try {
      const results = this.db.exec(normalized);
      const executionTimeMs = Math.round((performance.now() - startTime) * 100) / 100;

      if (!results || results.length === 0) {
        return {
          success: true,
          columns: [],
          rows: [],
          executionTimeMs,
          notices,
          rawCount: 0,
        };
      }

      // Ambil hasil query terakhir
      const lastResult = results[results.length - 1];
      const columns = lastResult.columns;
      const rows: Record<string, any>[] = lastResult.values.map((rowArr) => {
        const rowObj: Record<string, any> = {};
        columns.forEach((colName, idx) => {
          rowObj[colName] = rowArr[idx];
        });
        return rowObj;
      });

      return {
        success: true,
        columns,
        rows,
        executionTimeMs,
        notices,
        rawCount: rows.length,
      };
    } catch (err: any) {
      const executionTimeMs = Math.round((performance.now() - startTime) * 100) / 100;
      let errorMsg = err?.message || String(err);

      // Terjemahkan error umum SQLite menjadi narasi yang mendidik
      if (errorMsg.includes('no such table')) {
        const tableMatch = errorMsg.match(/no such table: ([\w_]+)/i);
        const tableName = tableMatch ? tableMatch[1] : 'tersebut';
        errorMsg = `Tabel '${tableName}' tidak ditemukan di buku arsip dungeon ini! Cek daftar tabel yang tersedia di panel skema.`;
      } else if (errorMsg.includes('no such column')) {
        const colMatch = errorMsg.match(/no such column: ([\w_.]+)/i);
        const colName = colMatch ? colMatch[1] : 'tersebut';
        errorMsg = `Kolom '${colName}' tidak ada di tabel terkait! Pastikan ejaan nama kolom sudah sesuai skema.`;
      } else if (errorMsg.includes('syntax error')) {
        errorMsg = `Mantra gagal dirapalkan karena kesalahan sintaks SQL! Periksa kembali titik koma, tanda kurung, atau kata kunci mantra. (${errorMsg})`;
      }

      return {
        success: false,
        columns: [],
        rows: [],
        executionTimeMs,
        notices,
        error: errorMsg,
      };
    }
  }
}

export const sqlEngine = new SqlEngine();
