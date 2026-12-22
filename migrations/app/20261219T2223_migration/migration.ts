#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/200a4c9765f76ee84fd3b5c402b12432a144a9aa1ae553fa91de0c945e2410d6/contract';
import startContract from '../../snapshots/200a4c9765f76ee84fd3b5c402b12432a144a9aa1ae553fa91de0c945e2410d6/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/972c0c33744750991cd4d55065b5c0d7b7b54e38f98222478765787b658ac6b8/contract';
import endContract from '../../snapshots/972c0c33744750991cd4d55065b5c0d7b7b54e38f98222478765787b658ac6b8/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Activity',
        column: col('seriesId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.dropNotNull({ schema: 'public', table: 'Activity', column: 'movieId' }),
      this.createIndex({
        schema: 'public',
        table: 'Activity',
        index: 'Activity_seriesId_idx_582cd0a3',
        columns: ['seriesId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Activity',
        index: 'Activity_userProfileId_seriesId_type_idx_5f81584c',
        columns: ['userProfileId', 'seriesId', 'type'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Activity',
        foreignKey: {
          name: 'Activity_seriesId_fkey',
          columns: ['seriesId'],
          references: { schema: 'public', table: 'Series', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
