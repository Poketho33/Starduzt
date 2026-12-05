#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/b0ee55a3b61da016596a05928d3b80c9cff3bbdacb2aecc0d8e1b0a6c348912e/contract';
import endContract from '../../snapshots/b0ee55a3b61da016596a05928d3b80c9cff3bbdacb2aecc0d8e1b0a6c348912e/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/95a6621e38f54474981fba89b0e01ab80d50f2be1380f42f9d71218b0b9fef1f/contract';
import startContract from '../../snapshots/95a6621e38f54474981fba89b0e01ab80d50f2be1380f42f9d71218b0b9fef1f/contract.json' with { type: 'json' };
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
