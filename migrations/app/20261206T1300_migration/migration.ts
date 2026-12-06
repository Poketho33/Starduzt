#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/5d00523f7910428f1010dec1ac9c28faec6559ac257f2789c3b60fab4cff352e/contract';
import startContract from '../../snapshots/5d00523f7910428f1010dec1ac9c28faec6559ac257f2789c3b60fab4cff352e/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/dfc34efb0136987af086da39a2cacbac51fd888f3ef4be6a55362b1215730aa8/contract';
import endContract from '../../snapshots/dfc34efb0136987af086da39a2cacbac51fd888f3ef4be6a55362b1215730aa8/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'ProfileMovie',
        constraint: 'ProfileMovie_seenAt_elem_not_null_d58b80a3',
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProfileMovie',
        column: col('seenCount', 'int4', {
          notNull: true,
          default: lit(0),
          codecRef: { codecId: 'pg/int4@1' },
        }),
      }),
      this.dropNotNull({ schema: 'public', table: 'ProfileMovie', column: 'seenAt' }),
      this.alterColumnType({
        schema: 'public',
        table: 'ProfileMovie',
        column: 'seenAt',
        type: 'timestamptz(3)',
        using: `(("seenAt")[1])::timestamptz(3)`
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
