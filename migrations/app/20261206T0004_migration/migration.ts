#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/03f7296563a10311cdfd7652d61dee61265f30d6edd5569659d74824d97148d5/contract';
import startContract from '../../snapshots/03f7296563a10311cdfd7652d61dee61265f30d6edd5569659d74824d97148d5/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d1308dab29006de16e73d1eb608599a6fa0c2c829cc4b97b58bcec2de720cee6/contract';
import endContract from '../../snapshots/d1308dab29006de16e73d1eb608599a6fa0c2c829cc4b97b58bcec2de720cee6/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropIndex({
        schema: 'public',
        table: 'UserProfile',
        index: 'user_profile_username_lower_key_4babe768',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'UserProfile',
        column: 'username',
        type: 'citext',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
