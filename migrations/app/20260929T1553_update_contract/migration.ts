#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/344ce3339eb0edc6f45f920ee22d8b2792b40441d33cef88b0f4b939e195a1e1/contract';
import startContract from '../../snapshots/344ce3339eb0edc6f45f920ee22d8b2792b40441d33cef88b0f4b939e195a1e1/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/f63efeb0bfe001beeb0db5af4c33ce0bc38efeca811a48694cd4d1b1305e4218/contract';
import endContract from '../../snapshots/f63efeb0bfe001beeb0db5af4c33ce0bc38efeca811a48694cd4d1b1305e4218/contract.json' with { type: 'json' };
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
