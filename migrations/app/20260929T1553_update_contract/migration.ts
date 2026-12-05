#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/e3172dcf0a154db7abc62c5b348d7d58e121fb9ab75f817b763b7ceb77f2bc34/contract';
import startContract from '../../snapshots/e3172dcf0a154db7abc62c5b348d7d58e121fb9ab75f817b763b7ceb77f2bc34/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/878683e4bcb637d3c11ea7a93253d5dc55d2984f7d3ccfd0a814177c9e09b86f/contract';
import endContract from '../../snapshots/878683e4bcb637d3c11ea7a93253d5dc55d2984f7d3ccfd0a814177c9e09b86f/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'ProfileMovie',
        constraint: 'ProfileMovie_rewatchedAt_elem_not_null_00af25e2',
      }),
      this.dropColumn({ schema: 'public', table: 'ProfileMovie', column: 'rewatchedAt' }),
      this.addColumn({
        schema: 'public',
        table: 'ProfileMovie',
        column: col('rewatchedCounter', 'int4', {
          notNull: true,
          default: lit(0),
          codecRef: { codecId: 'pg/int4@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
