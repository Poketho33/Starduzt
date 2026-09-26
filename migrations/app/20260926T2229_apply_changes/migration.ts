#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/094a304398d1bca20ba1954ddf2c3a0050becf63eb52a756617fa85066b36ff0/contract';
import endContract from '../../snapshots/094a304398d1bca20ba1954ddf2c3a0050becf63eb52a756617fa85066b36ff0/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d12ed855e3b40465cca092567b9c68f84278e619faa937c64889f7c2f5eec1b6/contract';
import startContract from '../../snapshots/d12ed855e3b40465cca092567b9c68f84278e619faa937c64889f7c2f5eec1b6/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropIndex({ schema: 'public', table: 'Movie', index: 'Movie_tmdbId_key' }),
      this.addUnique({
        schema: 'public',
        table: 'Movie',
        constraint: 'Movie_tmdbId_key',
        columns: ['tmdbId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
