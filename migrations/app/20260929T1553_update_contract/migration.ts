#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/7570b1bde6899ab2b95531e32946c570db79c714a52b40d84dbafe203d049cbb/contract';
import startContract from '../../snapshots/7570b1bde6899ab2b95531e32946c570db79c714a52b40d84dbafe203d049cbb/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/4bb43b677355c041503c884344575428cf419a0853faf68164c1a9b7dfc856f0/contract';
import endContract from '../../snapshots/4bb43b677355c041503c884344575428cf419a0853faf68164c1a9b7dfc856f0/contract.json' with { type: 'json' };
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
