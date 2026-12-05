#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/7f2280fb8aeeb8e74f10a5f09271462f06ebe06ca814e18ef757e5a8fab7d117/contract';
import startContract from '../../snapshots/7f2280fb8aeeb8e74f10a5f09271462f06ebe06ca814e18ef757e5a8fab7d117/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b8a177877d6c73170e94fff974125bcebf5a7c37077d32d97ff5b6d1b6d7b4ec/contract';
import endContract from '../../snapshots/b8a177877d6c73170e94fff974125bcebf5a7c37077d32d97ff5b6d1b6d7b4ec/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropDefault({ schema: 'public', table: 'UserProfile', column: 'id' })];
  }
}

MigrationCLI.run(import.meta.url, M);
