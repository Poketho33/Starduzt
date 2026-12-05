#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/8ef8f06dd0d48c1b5eb8e9573047363503383352d6da07f03958401bb29c0c66/contract';
import endContract from '../../snapshots/8ef8f06dd0d48c1b5eb8e9573047363503383352d6da07f03958401bb29c0c66/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/4bb43b677355c041503c884344575428cf419a0853faf68164c1a9b7dfc856f0/contract';
import startContract from '../../snapshots/4bb43b677355c041503c884344575428cf419a0853faf68164c1a9b7dfc856f0/contract.json' with { type: 'json' };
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
