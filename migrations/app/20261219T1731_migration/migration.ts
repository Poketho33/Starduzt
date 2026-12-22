#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/200a4c9765f76ee84fd3b5c402b12432a144a9aa1ae553fa91de0c945e2410d6/contract';
import endContract from '../../snapshots/200a4c9765f76ee84fd3b5c402b12432a144a9aa1ae553fa91de0c945e2410d6/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/482a22b6ad40a58de3f193fab313bd76c4767f57e663829aff40676b1ac22f44/contract';
import startContract from '../../snapshots/482a22b6ad40a58de3f193fab313bd76c4767f57e663829aff40676b1ac22f44/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'ProfileSeries',
        column: col('favoriteSeason', 'int2', { codecRef: { codecId: 'pg/int2@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProfileSeries',
        column: col('favoritedAt', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProfileSeries',
        column: col('rating', 'int2', { codecRef: { codecId: 'pg/int2@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProfileSeries',
        column: col('seenAt', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProfileSeries',
        column: col('seenCount', 'int4', {
          notNull: true,
          default: lit(0),
          codecRef: { codecId: 'pg/int4@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProfileSeries',
        column: col('watchlistedAt', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileSeries',
        index: 'ProfileSeries_seriesId_favoritedAt_idx_4dd71023',
        columns: ['seriesId', 'favoritedAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileSeries',
        index: 'ProfileSeries_seriesId_rating_idx_609aeb09',
        columns: ['seriesId', 'rating'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileSeries',
        index: 'ProfileSeries_seriesId_seenAt_idx_7576650c',
        columns: ['seriesId', 'seenAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileSeries',
        index: 'ProfileSeries_seriesId_watchlistedAt_idx_f527ac2c',
        columns: ['seriesId', 'watchlistedAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileSeries',
        index: 'ProfileSeries_userProfileId_favoritedAt_idx_642a79de',
        columns: ['userProfileId', 'favoritedAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileSeries',
        index: 'ProfileSeries_userProfileId_rating_idx_aaf69fbc',
        columns: ['userProfileId', 'rating'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileSeries',
        index: 'ProfileSeries_userProfileId_seenAt_idx_9d58c3a2',
        columns: ['userProfileId', 'seenAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileSeries',
        index: 'ProfileSeries_userProfileId_watchlistedAt_idx_7d8ca9ac',
        columns: ['userProfileId', 'watchlistedAt'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
