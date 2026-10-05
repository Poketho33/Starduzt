#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/445842eb8050f6719123ed5327a0a36451dac9225bf938dea6187e4846966dc2/contract';
import endContract from '../../snapshots/445842eb8050f6719123ed5327a0a36451dac9225bf938dea6187e4846966dc2/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f5c7dc44d0ac876c15fde100cd85b02230cd95daf323fb851907538494f25ae1/contract';
import startContract from '../../snapshots/f5c7dc44d0ac876c15fde100cd85b02230cd95daf323fb851907538494f25ae1/contract.json' with { type: 'json' };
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
