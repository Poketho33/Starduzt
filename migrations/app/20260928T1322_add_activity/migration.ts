#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/8bddc1cfd60d4169128f5cf7777b9d4cc92584a2800692190650fd1ca88d9ece/contract';
import startContract from '../../snapshots/8bddc1cfd60d4169128f5cf7777b9d4cc92584a2800692190650fd1ca88d9ece/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/fc4b106a2d28671c827be74d82e2381806f0589fc281b3e2e4ca1cd76615263e/contract';
import endContract from '../../snapshots/fc4b106a2d28671c827be74d82e2381806f0589fc281b3e2e4ca1cd76615263e/contract.json' with { type: 'json' };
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
