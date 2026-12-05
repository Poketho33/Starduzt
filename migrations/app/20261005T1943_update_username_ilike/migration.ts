#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/bf69968bd7baa48f81f8d66e1103df056d02456d1f059dae1cfadbc753793c20/contract';
import endContract from '../../snapshots/bf69968bd7baa48f81f8d66e1103df056d02456d1f059dae1cfadbc753793c20/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/9926a8cdaf5b0a4fad6831a465651136ca17c608ecaa18f5fd44028598545e60/contract';
import startContract from '../../snapshots/9926a8cdaf5b0a4fad6831a465651136ca17c608ecaa18f5fd44028598545e60/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createIndex({
        schema: 'public',
        table: 'UserProfile',
        index: 'user_profile_username_lower_key_4babe768',
        expression: 'lower(username)',
        extras: { unique: true },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
