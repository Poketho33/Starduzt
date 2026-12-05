#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0bd2cc167b0e6d462028c6c75e1732847f364c83a5395c1b841890ed8cf01ce2/contract';
import endContract from '../../snapshots/0bd2cc167b0e6d462028c6c75e1732847f364c83a5395c1b841890ed8cf01ce2/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/878683e4bcb637d3c11ea7a93253d5dc55d2984f7d3ccfd0a814177c9e09b86f/contract';
import startContract from '../../snapshots/878683e4bcb637d3c11ea7a93253d5dc55d2984f7d3ccfd0a814177c9e09b86f/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropColumn({ schema: 'public', table: 'ProfileMovie', column: 'rewatchedCounter' }),
      this.addUnique({
        schema: 'public',
        table: 'Activity',
        constraint: 'Activity_userProfileId_movieId_type_key',
        columns: ['userProfileId', 'movieId', 'type'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
