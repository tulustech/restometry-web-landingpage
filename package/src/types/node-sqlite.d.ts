export interface SqliteStatementSync {
  run(...params: Array<string | number | null | Uint8Array>): {
    changes: number | bigint;
    lastInsertRowid: number | bigint;
  };
  get(...params: Array<string | number | null | Uint8Array>): Record<string, unknown> | undefined;
  all(...params: Array<string | number | null | Uint8Array>): Array<Record<string, unknown>>;
}

export interface SqliteDatabaseSync {
  exec(sql: string): void;
  prepare(sql: string): SqliteStatementSync;
  close(): void;
}

export interface NodeSqliteModule {
  DatabaseSync: new (location: string) => SqliteDatabaseSync;
}
