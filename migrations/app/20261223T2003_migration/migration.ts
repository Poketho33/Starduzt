#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/3a33159345f4ad0a7d1331d4ea56b50e0a4e7f178f35153a2d031ee34a93912e/contract';
import endContract from '../../snapshots/3a33159345f4ad0a7d1331d4ea56b50e0a4e7f178f35153a2d031ee34a93912e/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/972c0c33744750991cd4d55065b5c0d7b7b54e38f98222478765787b658ac6b8/contract';
import startContract from '../../snapshots/972c0c33744750991cd4d55065b5c0d7b7b54e38f98222478765787b658ac6b8/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'UserFollow',
        columns: [
          col('followerId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('followingId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['followerId', 'followingId'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'UserProfile',
        column: col('seriesId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.createIndex({
        schema: 'public',
        table: 'UserFollow',
        index: 'UserFollow_followerId_idx_2aa6c62d',
        columns: ['followerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'UserFollow',
        index: 'UserFollow_followingId_idx_1cf16645',
        columns: ['followingId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'UserFollow',
        foreignKey: {
          name: 'UserFollow_followerId_fkey',
          columns: ['followerId'],
          references: { schema: 'public', table: 'UserProfile', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'UserFollow',
        foreignKey: {
          name: 'UserFollow_followingId_fkey',
          columns: ['followingId'],
          references: { schema: 'public', table: 'UserProfile', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'UserProfile',
        foreignKey: {
          name: 'UserProfile_seriesId_fkey',
          columns: ['seriesId'],
          references: { schema: 'public', table: 'Series', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
