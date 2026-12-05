#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/edec95f8cc09ca5f3ec7aaf62e7ba3fcf3aac6d2ddf6245d321992bf6a7725db/contract';
import endContract from '../../snapshots/edec95f8cc09ca5f3ec7aaf62e7ba3fcf3aac6d2ddf6245d321992bf6a7725db/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/bc28819275d700c1ef09e434e71b1c937149cc77ec29962d110769866462efdc/contract';
import startContract from '../../snapshots/bc28819275d700c1ef09e434e71b1c937149cc77ec29962d110769866462efdc/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropColumn({ schema: 'public', table: 'UserProfile', column: 'onboardingComplete' }),
      this.dropIndex({ schema: 'public', table: 'UserProfile', index: 'UserProfile_username_key' }),
      this.dropTable({ schema: 'public', table: '_prisma_migrations' }),
      this.addUnique({
        schema: 'public',
        table: 'UserProfile',
        constraint: 'UserProfile_username_key',
        columns: ['username'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
