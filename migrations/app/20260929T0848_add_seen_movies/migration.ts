#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/3f5acdd93aa093a58c1a95bd0d81e10680ee0db5d3c72a61c32a324b346f4de9/contract';
import endContract from '../../snapshots/3f5acdd93aa093a58c1a95bd0d81e10680ee0db5d3c72a61c32a324b346f4de9/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/fc4b106a2d28671c827be74d82e2381806f0589fc281b3e2e4ca1cd76615263e/contract';
import startContract from '../../snapshots/fc4b106a2d28671c827be74d82e2381806f0589fc281b3e2e4ca1cd76615263e/contract.json' with { type: 'json' };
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
