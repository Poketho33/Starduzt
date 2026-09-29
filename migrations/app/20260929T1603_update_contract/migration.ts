#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/5cd22959ed05fb5a8e40d5484e7817b03b32e7bc49113b428425d923497b11d8/contract';
import endContract from '../../snapshots/5cd22959ed05fb5a8e40d5484e7817b03b32e7bc49113b428425d923497b11d8/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f63efeb0bfe001beeb0db5af4c33ce0bc38efeca811a48694cd4d1b1305e4218/contract';
import startContract from '../../snapshots/f63efeb0bfe001beeb0db5af4c33ce0bc38efeca811a48694cd4d1b1305e4218/contract.json' with { type: 'json' };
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
