#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/b3f902801e1e9cb8269039aa93a1ed03089b51349a3a0d9c935f8f8d666483db/contract';
import endContract from '../../snapshots/b3f902801e1e9cb8269039aa93a1ed03089b51349a3a0d9c935f8f8d666483db/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/aaf949c68ed701574f60803ad241e17451e6cc90549f553c11e3ff56d3582085/contract';
import startContract from '../../snapshots/aaf949c68ed701574f60803ad241e17451e6cc90549f553c11e3ff56d3582085/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: '_SeenMovies',
        columns: [
          col('A', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('B', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['A', 'B'], { name: '_SeenMovies_AB_pkey' })],
      }),
      this.createIndex({
        schema: 'public',
        table: '_SeenMovies',
        index: '_SeenMovies_B_index',
        columns: ['B'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: '_SeenMovies',
        foreignKey: {
          name: '_SeenMovies_A_fkey',
          columns: ['A'],
          references: { schema: 'public', table: 'Movie', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: '_SeenMovies',
        foreignKey: {
          name: '_SeenMovies_B_fkey',
          columns: ['B'],
          references: { schema: 'public', table: 'UserProfile', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
