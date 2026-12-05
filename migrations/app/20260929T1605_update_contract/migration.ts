#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/7a128ba0c925550bc025841e01e4e05cd6bd598737c68f8fdf8c52fd629a4590/contract';
import endContract from '../../snapshots/7a128ba0c925550bc025841e01e4e05cd6bd598737c68f8fdf8c52fd629a4590/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/878683e4bcb637d3c11ea7a93253d5dc55d2984f7d3ccfd0a814177c9e09b86f/contract';
import startContract from '../../snapshots/878683e4bcb637d3c11ea7a93253d5dc55d2984f7d3ccfd0a814177c9e09b86f/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropColumn({ schema: 'public', table: 'ProfileMovie', column: 'rewatchedCounter' }),
      this.createIndex({
        schema: 'public',
        table: 'Activity',
        index: 'Activity_userProfileId_movieId_type_idx_d3a20c76',
        columns: ['userProfileId', 'movieId', 'type'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
