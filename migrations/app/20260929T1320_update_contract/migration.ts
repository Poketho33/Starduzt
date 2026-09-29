#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/3f5acdd93aa093a58c1a95bd0d81e10680ee0db5d3c72a61c32a324b346f4de9/contract';
import startContract from '../../snapshots/3f5acdd93aa093a58c1a95bd0d81e10680ee0db5d3c72a61c32a324b346f4de9/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/ef336371f321f3c84459bb80d6ebb1e88e61254d85c961ca4aac62f55c7daa72/contract';
import endContract from '../../snapshots/ef336371f321f3c84459bb80d6ebb1e88e61254d85c961ca4aac62f55c7daa72/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  lit,
  placeholder,
  primaryKey,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'Activity',
        constraint: 'Activity_type_check_9b9452b1',
      }),
      this.dropTable({ schema: 'public', table: '_FavoriteMovies' }),
      this.dropTable({ schema: 'public', table: '_SeenMovies' }),
      this.dropTable({ schema: 'public', table: '_WatchListMovies' }),
      this.createTable({
        schema: 'public',
        table: 'ProfileMovie',
        columns: [
          col('favoritedAt', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-temporal@1', typeParams: { precision: 6 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('movieId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('rewatchedAt', 'timestamptz(6)[]', {
            notNull: true,
            default: lit([]),
            codecRef: {
              codecId: 'pg/timestamptz-temporal@1',
              typeParams: { precision: 6 },
              many: true,
            },
          }),
          col('seenAt', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-temporal@1', typeParams: { precision: 6 } },
          }),
          col('userProfileId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('watchlistedAt', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-temporal@1', typeParams: { precision: 6 } },
          }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'ProfileMovie_pkey' }),
          checkExpression(
            'ProfileMovie_rewatchedAt_elem_not_null_00af25e2',
            'array_position("rewatchedAt", NULL) IS NULL',
          ),
        ],
      }),
      this.dataTransform(endContract, 'typechange-Activity-id', {
        check: () => placeholder('typechange-Activity-id:check'),
        run: () => placeholder('typechange-Activity-id:run'),
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'Activity',
        column: 'id',
        options: {
          qualifiedTargetType: 'text',
          formatTypeExpected: 'text',
          rawTargetTypeForLabel: 'text',
        },
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Activity',
        constraint: 'Activity_type_check_df1acdd0',
        expression: "\"type\" IN ('FAVORITED', 'WATCHLISTED', 'SEEN', 'REWATCHED')",
      }),
      this.addUnique({
        schema: 'public',
        table: 'ProfileMovie',
        constraint: 'ProfileMovie_userProfileId_movieId_key',
        columns: ['userProfileId', 'movieId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileMovie',
        index: 'ProfileMovie_movieId_favoritedAt_idx_955f1c89',
        columns: ['movieId', 'favoritedAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileMovie',
        index: 'ProfileMovie_movieId_seenAt_idx_4c9988c8',
        columns: ['movieId', 'seenAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileMovie',
        index: 'ProfileMovie_movieId_watchlistedAt_idx_70347a63',
        columns: ['movieId', 'watchlistedAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileMovie',
        index: 'ProfileMovie_userProfileId_favoritedAt_idx_642a79de',
        columns: ['userProfileId', 'favoritedAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileMovie',
        index: 'ProfileMovie_userProfileId_seenAt_idx_9d58c3a2',
        columns: ['userProfileId', 'seenAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileMovie',
        index: 'ProfileMovie_userProfileId_watchlistedAt_idx_7d8ca9ac',
        columns: ['userProfileId', 'watchlistedAt'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProfileMovie',
        foreignKey: {
          name: 'ProfileMovie_movieId_fkey',
          columns: ['movieId'],
          references: { schema: 'public', table: 'Movie', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProfileMovie',
        foreignKey: {
          name: 'ProfileMovie_userProfileId_fkey',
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
