#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/b2eb965820d6656343a4d015c35fdd543440fe68ee39c1ee3b548531a7141122/contract';
import endContract from '../../snapshots/b2eb965820d6656343a4d015c35fdd543440fe68ee39c1ee3b548531a7141122/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/781f21c1557506526f966ae6be997022bee7edc7c7a61d8bf4e10681f9865f80/contract';
import startContract from '../../snapshots/781f21c1557506526f966ae6be997022bee7edc7c7a61d8bf4e10681f9865f80/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropTable({ schema: 'public', table: '_UserMovieSelection' }),
      this.createTable({
        schema: 'public',
        table: 'UserMovieSelection',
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
        table: 'UserMovieSelection',
        constraint: 'UserMovieSelection_userProfileId_order_key',
        columns: ['userProfileId', 'order'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'UserMovieSelection',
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
        table: 'UserMovieSelection',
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
