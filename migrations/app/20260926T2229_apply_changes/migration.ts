#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/b32314b532fe9b91d5a1b1417e63a08fa078a16e83a11dc2dcdb0e500c025db3/contract';
import endContract from '../../snapshots/b32314b532fe9b91d5a1b1417e63a08fa078a16e83a11dc2dcdb0e500c025db3/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b0ee55a3b61da016596a05928d3b80c9cff3bbdacb2aecc0d8e1b0a6c348912e/contract';
import startContract from '../../snapshots/b0ee55a3b61da016596a05928d3b80c9cff3bbdacb2aecc0d8e1b0a6c348912e/contract.json' with { type: 'json' };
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
