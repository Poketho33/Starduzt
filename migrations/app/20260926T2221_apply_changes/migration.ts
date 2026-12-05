#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/1414f76c84f1239eae77869884a914c97a492c3d8fcc638c11f88ef37a355014/contract';
import startContract from '../../snapshots/1414f76c84f1239eae77869884a914c97a492c3d8fcc638c11f88ef37a355014/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b34c6a9439a9494caad72bade359a7d8713ce3cbe26a108ec8c2b7a1957f67a3/contract';
import endContract from '../../snapshots/b34c6a9439a9494caad72bade359a7d8713ce3cbe26a108ec8c2b7a1957f67a3/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropDefault({ schema: 'public', table: 'UserProfile', column: 'id' })];
  }
}

MigrationCLI.run(import.meta.url, M);
