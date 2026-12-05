#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/03f7296563a10311cdfd7652d61dee61265f30d6edd5569659d74824d97148d5/contract';
import endContract from '../../snapshots/03f7296563a10311cdfd7652d61dee61265f30d6edd5569659d74824d97148d5/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/bf69968bd7baa48f81f8d66e1103df056d02456d1f059dae1cfadbc753793c20/contract';
import startContract from '../../snapshots/bf69968bd7baa48f81f8d66e1103df056d02456d1f059dae1cfadbc753793c20/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropDefault({ schema: 'public', table: 'Activity', column: 'createdAt' }),
      this.dropDefault({ schema: 'public', table: 'Activity', column: 'id' }),
      this.dropDefault({ schema: 'public', table: 'Movie', column: 'title' }),
      this.dropDefault({ schema: 'public', table: 'UserProfile', column: 'createdAt' }),
      this.dropDefault({ schema: 'public', table: 'UserProfile', column: 'updatedAt' }),
      this.alterColumnType({
        schema: 'public',
        table: 'Activity',
        column: 'createdAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'Activity',
        column: 'id',
        type: 'text',
        operationClass: 'widening',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'ProfileMovie',
        column: 'favoritedAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'ProfileMovie',
        column: 'seenAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'ProfileMovie',
        column: 'watchlistedAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'UserProfile',
        column: 'createdAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'UserProfile',
        column: 'updatedAt',
        type: 'timestamptz(3)',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
