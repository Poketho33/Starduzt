#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/b0f11b241188095db77f8c1f2bd3ec1d26af5a582d20aecde74fe2f8f752b337/contract';
import endContract from '../../snapshots/b0f11b241188095db77f8c1f2bd3ec1d26af5a582d20aecde74fe2f8f752b337/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e938fc3d336798fc4e4f6383306df97e2537db4fcbc3aa3b44c4ba299d89e5e4/contract';
import startContract from '../../snapshots/e938fc3d336798fc4e4f6383306df97e2537db4fcbc3aa3b44c4ba299d89e5e4/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, lit, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropTable({ schema: 'public', table: 'UserMovieSelection' }),
      this.dropConstraint({
        schema: 'public',
        table: '_FavoriteMovies',
        constraint: '_FavoriteMovies_A_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: '_FavoriteMovies',
        constraint: '_FavoriteMovies_B_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: '_WatchListMovies',
        constraint: '_WatchListMovies_A_fkey',
        kind: 'foreignKey',
      }),
      this.dropTable({ schema: 'public', table: 'Movie' }),
      this.dropConstraint({
        schema: 'public',
        table: '_WatchListMovies',
        constraint: '_WatchListMovies_B_fkey',
        kind: 'foreignKey',
      }),
      this.dropTable({ schema: 'public', table: 'UserProfile' }),
      this.createTable({
        schema: 'public',
        table: 'movie',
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
        table: 'userMovieSelection',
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
        table: 'userProfile',
        columns: [
          col('bio', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(6)', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1', typeParams: { precision: 6 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('image', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('mood', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('movieId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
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
      this.addUnique({
        schema: 'public',
        table: 'movie',
        constraint: 'Movie_tmdbId_key',
        columns: ['tmdbId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'userMovieSelection',
        constraint: 'UserMovieSelection_userProfileId_order_key',
        columns: ['userProfileId', 'order'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'userProfile',
        constraint: 'UserProfile_userId_key',
        columns: ['userId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'userProfile',
        constraint: 'UserProfile_username_key',
        columns: ['username'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: '_FavoriteMovies',
        foreignKey: {
          name: '_FavoriteMovies_A_fkey',
          columns: ['A'],
          references: { schema: 'public', table: 'movie', columns: ['id'] },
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
          references: { schema: 'public', table: 'movie', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'userMovieSelection',
        foreignKey: {
          name: 'UserMovieSelection_movieId_fkey',
          columns: ['movieId'],
          references: { schema: 'public', table: 'movie', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'userMovieSelection',
        foreignKey: {
          name: 'UserMovieSelection_userProfileId_fkey',
          columns: ['userProfileId'],
          references: { schema: 'public', table: 'userProfile', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'userProfile',
        foreignKey: {
          name: 'UserProfile_movieId_fkey',
          columns: ['movieId'],
          references: { schema: 'public', table: 'movie', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: '_FavoriteMovies',
        foreignKey: {
          name: '_FavoriteMovies_B_fkey',
          columns: ['B'],
          references: { schema: 'public', table: 'userProfile', columns: ['id'] },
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
          references: { schema: 'public', table: 'userProfile', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
