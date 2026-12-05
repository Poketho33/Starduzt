#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/1414f76c84f1239eae77869884a914c97a492c3d8fcc638c11f88ef37a355014/contract';
import endContract from '../../snapshots/1414f76c84f1239eae77869884a914c97a492c3d8fcc638c11f88ef37a355014/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, lit, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Movie',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('imgURL', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', {
            notNull: true,
            default: lit('Untitled Movie'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('tmdbId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'Movie_pkey' })],
      }),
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
      this.createTable({
        schema: 'public',
        table: 'UserProfile',
        columns: [
          col('bio', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(6)', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1', typeParams: { precision: 6 } },
          }),
          col('id', 'text', {
            notNull: true,
            default: fn('(gen_random_uuid())::text'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('image', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('mood', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('movieId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('onboardingComplete', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('updatedAt', 'timestamptz(6)', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1', typeParams: { precision: 6 } },
          }),
          col('userId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('username', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'UserProfile_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: '_FavoriteMovies',
        columns: [
          col('A', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('B', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['A', 'B'], { name: '_FavoriteMovies_AB_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: '_WatchListMovies',
        columns: [
          col('A', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('B', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['A', 'B'], { name: '_WatchListMovies_AB_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: '_prisma_migrations',
        columns: [
          col('applied_steps_count', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('checksum', 'character varying(64)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 64 } },
          }),
          col('finished_at', 'timestamptz', { codecRef: { codecId: 'pg/timestamptz-temporal@1' } }),
          col('id', 'character varying(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 36 } },
          }),
          col('logs', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('migration_name', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('rolled_back_at', 'timestamptz', {
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('started_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
        ],
        constraints: [primaryKey(['id'], { name: '_prisma_migrations_pkey' })],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Movie',
        index: 'Movie_tmdbId_key',
        columns: ['tmdbId'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'UserMovieSelection',
        index: 'UserMovieSelection_userProfileId_order_key',
        columns: ['userProfileId', 'order'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'UserProfile',
        index: 'UserProfile_userId_key',
        columns: ['userId'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'UserProfile',
        index: 'UserProfile_username_key',
        columns: ['username'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: '_FavoriteMovies',
        index: '_FavoriteMovies_B_index',
        columns: ['B'],
      }),
      this.createIndex({
        schema: 'public',
        table: '_WatchListMovies',
        index: '_WatchListMovies_B_index',
        columns: ['B'],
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
      this.addForeignKey({
        schema: 'public',
        table: 'UserProfile',
        foreignKey: {
          name: 'UserProfile_movieId_fkey',
          columns: ['movieId'],
          references: { schema: 'public', table: 'Movie', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: '_FavoriteMovies',
        foreignKey: {
          name: '_FavoriteMovies_A_fkey',
          columns: ['A'],
          references: { schema: 'public', table: 'Movie', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: '_FavoriteMovies',
        foreignKey: {
          name: '_FavoriteMovies_B_fkey',
          columns: ['B'],
          references: { schema: 'public', table: 'UserProfile', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: '_WatchListMovies',
        foreignKey: {
          name: '_WatchListMovies_A_fkey',
          columns: ['A'],
          references: { schema: 'public', table: 'Movie', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: '_WatchListMovies',
        foreignKey: {
          name: '_WatchListMovies_B_fkey',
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
