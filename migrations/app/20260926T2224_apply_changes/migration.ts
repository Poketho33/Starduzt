#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/b8a177877d6c73170e94fff974125bcebf5a7c37077d32d97ff5b6d1b6d7b4ec/contract';
import startContract from '../../snapshots/b8a177877d6c73170e94fff974125bcebf5a7c37077d32d97ff5b6d1b6d7b4ec/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/95a6621e38f54474981fba89b0e01ab80d50f2be1380f42f9d71218b0b9fef1f/contract';
import endContract from '../../snapshots/95a6621e38f54474981fba89b0e01ab80d50f2be1380f42f9d71218b0b9fef1f/contract.json' with { type: 'json' };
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
