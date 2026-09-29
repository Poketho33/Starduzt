#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/708a95dfc79974e173564ddeab9ce7ecea6098e40bde9234dcb44fa08632e16c/contract';
import endContract from '../../snapshots/708a95dfc79974e173564ddeab9ce7ecea6098e40bde9234dcb44fa08632e16c/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f63efeb0bfe001beeb0db5af4c33ce0bc38efeca811a48694cd4d1b1305e4218/contract';
import startContract from '../../snapshots/f63efeb0bfe001beeb0db5af4c33ce0bc38efeca811a48694cd4d1b1305e4218/contract.json' with { type: 'json' };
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
