#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/3983ff416908e2fcd0f4351ecfabe86b8485806261a5661f6df61511bd6664ea/contract';
import startContract from '../../snapshots/3983ff416908e2fcd0f4351ecfabe86b8485806261a5661f6df61511bd6664ea/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/ef50ccf22c5a3f48bbd803a623a635d6217469564cc666449a4ecb55adfbc6d5/contract';
import endContract from '../../snapshots/ef50ccf22c5a3f48bbd803a623a635d6217469564cc666449a4ecb55adfbc6d5/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropIndex({ schema: 'public', table: 'UserProfile', index: 'UserProfile_userId_key' }),
      this.addUnique({
        schema: 'public',
        table: 'UserProfile',
        constraint: 'UserProfile_userId_key',
        columns: ['userId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
