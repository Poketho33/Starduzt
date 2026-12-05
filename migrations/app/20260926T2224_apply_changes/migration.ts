#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/b34c6a9439a9494caad72bade359a7d8713ce3cbe26a108ec8c2b7a1957f67a3/contract';
import startContract from '../../snapshots/b34c6a9439a9494caad72bade359a7d8713ce3cbe26a108ec8c2b7a1957f67a3/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/bc28819275d700c1ef09e434e71b1c937149cc77ec29962d110769866462efdc/contract';
import endContract from '../../snapshots/bc28819275d700c1ef09e434e71b1c937149cc77ec29962d110769866462efdc/contract.json' with { type: 'json' };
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
