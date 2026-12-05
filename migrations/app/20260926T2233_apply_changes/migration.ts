#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/193389c63da3b1300d412488a1be8631dc5b546f8c217e9d63229aa4a586bbac/contract';
import startContract from '../../snapshots/193389c63da3b1300d412488a1be8631dc5b546f8c217e9d63229aa4a586bbac/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/16694c2c708b7ab69eb0c38a33ee35ee558bdefb38780513dfa7d8dc4897a603/contract';
import endContract from '../../snapshots/16694c2c708b7ab69eb0c38a33ee35ee558bdefb38780513dfa7d8dc4897a603/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropTable({ schema: 'public', table: 'UserMovieSelection' }),
      this.createTable({
        schema: 'public',
        table: '_UserMovieSelection',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('movieId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('order', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('userProfileId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'UserMovieSelection_pkey' })],
      }),
      this.addUnique({
        schema: 'public',
        table: '_UserMovieSelection',
        constraint: 'UserMovieSelection_userProfileId_order_key',
        columns: ['userProfileId', 'order'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: '_UserMovieSelection',
        foreignKey: {
          name: 'UserMovieSelection_movieId_fkey',
          columns: ['movieId'],
          references: { schema: 'public', table: 'Movie', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: '_UserMovieSelection',
        foreignKey: {
          name: 'UserMovieSelection_userProfileId_fkey',
          columns: ['userProfileId'],
          references: { schema: 'public', table: 'UserProfile', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
