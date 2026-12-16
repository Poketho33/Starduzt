#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/5666954c5e9672fa7aaade1fb0f48bb2f0d2603c34a31a2f5fb0c9cc1d6323a9/contract';
import startContract from '../../snapshots/5666954c5e9672fa7aaade1fb0f48bb2f0d2603c34a31a2f5fb0c9cc1d6323a9/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/abf71be821a0d8ef5eb93637003240ef85cec8d69ecc729e79432743b944a815/contract';
import endContract from '../../snapshots/abf71be821a0d8ef5eb93637003240ef85cec8d69ecc729e79432743b944a815/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'ProfileSeries',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('seriesId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userProfileId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'ProfileSeries_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'Series',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('imgURL', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('tmdbId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'Series_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'UserSeriesSelection',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('order', 'int2', { notNull: true, codecRef: { codecId: 'pg/int2@1' } }),
          col('seriesId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userProfileId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'UserSeriesSelection_pkey' })],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ProfileSeries',
        constraint: 'ProfileSeries_userProfileId_movieId_key',
        columns: ['userProfileId', 'seriesId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Series',
        constraint: 'Series_tmdbId_key',
        columns: ['tmdbId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'UserSeriesSelection',
        constraint: 'UserSeriesSelection_userProfileId_order_key',
        columns: ['userProfileId', 'order'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProfileSeries',
        foreignKey: {
          name: 'ProfileSeries_seriesId_fkey',
          columns: ['seriesId'],
          references: { schema: 'public', table: 'Series', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProfileSeries',
        foreignKey: {
          name: 'ProfileSeries_userProfileId_fkey',
          columns: ['userProfileId'],
          references: { schema: 'public', table: 'UserProfile', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'UserSeriesSelection',
        foreignKey: {
          name: 'UserSeriesSelection_seriesId_fkey',
          columns: ['seriesId'],
          references: { schema: 'public', table: 'Series', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'UserSeriesSelection',
        foreignKey: {
          name: 'UserSeriesSelection_userProfileId_fkey',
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
