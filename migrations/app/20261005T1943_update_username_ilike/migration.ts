#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/c33c9b619ef5a17f75f45ad78dce6a7cc379da59a4217091d338fd3228acaa3f/contract';
import endContract from '../../snapshots/c33c9b619ef5a17f75f45ad78dce6a7cc379da59a4217091d338fd3228acaa3f/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/21233a7dc7c9d1f8be9b17069d2e9c4db09a35ddbdd461bfeaf279692d61fa31/contract';
import startContract from '../../snapshots/21233a7dc7c9d1f8be9b17069d2e9c4db09a35ddbdd461bfeaf279692d61fa31/contract.json' with { type: 'json' };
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
