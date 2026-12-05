#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/b2eb965820d6656343a4d015c35fdd543440fe68ee39c1ee3b548531a7141122/contract';
import startContract from '../../snapshots/b2eb965820d6656343a4d015c35fdd543440fe68ee39c1ee3b548531a7141122/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/2d3554d048a1d2af844701ccc2da2f972ba9465d64ee1be3ed48ba25f7914624/contract';
import endContract from '../../snapshots/2d3554d048a1d2af844701ccc2da2f972ba9465d64ee1be3ed48ba25f7914624/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  primaryKey,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Activity',
        columns: [
          col('createdAt', 'timestamptz(6)', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1', typeParams: { precision: 6 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('movieId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userProfileId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'Activity_pkey' }),
          checkExpression(
            'Activity_type_check_9b9452b1',
            "\"type\" IN ('watchlisted', 'favorited', 'seen', 'rewatched')",
          ),
        ],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Activity',
        index: 'Activity_movieId_idx_8cb9f9db',
        columns: ['movieId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Activity',
        index: 'Activity_userProfileId_createdAt_idx_53b253e6',
        columns: ['userProfileId', 'createdAt'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Activity',
        foreignKey: {
          name: 'Activity_movieId_fkey',
          columns: ['movieId'],
          references: { schema: 'public', table: 'Movie', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Activity',
        foreignKey: {
          name: 'Activity_userProfileId_fkey',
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
