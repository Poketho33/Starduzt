#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/1bd4373884a80c30ef3f2bb882b8995eb01d4cb1f5c3f26200b632ba6df5ce04/contract';
import endContract from '../../snapshots/1bd4373884a80c30ef3f2bb882b8995eb01d4cb1f5c3f26200b632ba6df5ce04/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/2d3554d048a1d2af844701ccc2da2f972ba9465d64ee1be3ed48ba25f7914624/contract';
import startContract from '../../snapshots/2d3554d048a1d2af844701ccc2da2f972ba9465d64ee1be3ed48ba25f7914624/contract.json' with { type: 'json' };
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
