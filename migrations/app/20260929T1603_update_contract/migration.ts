#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/926ab6d9b5a503413b4a04a637ad4927db7da5034510ea58ee3873ba7b314cf2/contract';
import endContract from '../../snapshots/926ab6d9b5a503413b4a04a637ad4927db7da5034510ea58ee3873ba7b314cf2/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/4bb43b677355c041503c884344575428cf419a0853faf68164c1a9b7dfc856f0/contract';
import startContract from '../../snapshots/4bb43b677355c041503c884344575428cf419a0853faf68164c1a9b7dfc856f0/contract.json' with { type: 'json' };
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
