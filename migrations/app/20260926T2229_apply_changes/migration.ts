#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/193389c63da3b1300d412488a1be8631dc5b546f8c217e9d63229aa4a586bbac/contract';
import endContract from '../../snapshots/193389c63da3b1300d412488a1be8631dc5b546f8c217e9d63229aa4a586bbac/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/edec95f8cc09ca5f3ec7aaf62e7ba3fcf3aac6d2ddf6245d321992bf6a7725db/contract';
import startContract from '../../snapshots/edec95f8cc09ca5f3ec7aaf62e7ba3fcf3aac6d2ddf6245d321992bf6a7725db/contract.json' with { type: 'json' };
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
