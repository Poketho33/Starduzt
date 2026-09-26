#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/d12ed855e3b40465cca092567b9c68f84278e619faa937c64889f7c2f5eec1b6/contract';
import endContract from '../../snapshots/d12ed855e3b40465cca092567b9c68f84278e619faa937c64889f7c2f5eec1b6/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/ef50ccf22c5a3f48bbd803a623a635d6217469564cc666449a4ecb55adfbc6d5/contract';
import startContract from '../../snapshots/ef50ccf22c5a3f48bbd803a623a635d6217469564cc666449a4ecb55adfbc6d5/contract.json' with { type: 'json' };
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
