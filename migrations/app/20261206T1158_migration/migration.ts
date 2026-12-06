#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/5d00523f7910428f1010dec1ac9c28faec6559ac257f2789c3b60fab4cff352e/contract';
import endContract from '../../snapshots/5d00523f7910428f1010dec1ac9c28faec6559ac257f2789c3b60fab4cff352e/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d1308dab29006de16e73d1eb608599a6fa0c2c829cc4b97b58bcec2de720cee6/contract';
import startContract from '../../snapshots/d1308dab29006de16e73d1eb608599a6fa0c2c829cc4b97b58bcec2de720cee6/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, placeholder, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'ProfileMovie',
        constraint: 'ProfileMovie_rating_check_9a620f1c',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'ProfileMovie',
        column: 'rating',
        type: 'int2',
        using: `NULL::int2`,
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'ProfileMovie',
        column: 'seenAt',
        type: 'timestamptz(3)[]',
        using: `CASE WHEN "seenAt" IS NULL THEN ARRAY[]::timestamptz(3)[] ELSE ARRAY["seenAt"::timestamptz(3)] END`
      }),
      this.setNotNull({ schema: 'public', table: 'ProfileMovie', column: 'seenAt' }),
      this.alterColumnType({
        schema: 'public',
        table: 'UserMovieSelection',
        column: 'order',
        type: 'int2',
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'ProfileMovie',
        constraint: 'ProfileMovie_seenAt_elem_not_null_d58b80a3',
        expression: sql`array_position("seenAt", NULL) IS NULL`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
