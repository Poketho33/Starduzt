#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/3a33159345f4ad0a7d1331d4ea56b50e0a4e7f178f35153a2d031ee34a93912e/contract';
import startContract from '../../snapshots/3a33159345f4ad0a7d1331d4ea56b50e0a4e7f178f35153a2d031ee34a93912e/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/afbaf5a5fac84fb95227bfbf85e981f7de060715880b181ae33ac22f3b235289/contract';
import endContract from '../../snapshots/afbaf5a5fac84fb95227bfbf85e981f7de060715880b181ae33ac22f3b235289/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Movie',
        column: col('lettId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'Movie',
        constraint: 'Movie_lettId_key',
        columns: ['lettId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
