#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/e85f6204a5e3a5fbd29a321c63f4862549a65726e7f96b72c188d4cec7d45351/contract';
import endContract from '../../snapshots/e85f6204a5e3a5fbd29a321c63f4862549a65726e7f96b72c188d4cec7d45351/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e938fc3d336798fc4e4f6383306df97e2537db4fcbc3aa3b44c4ba299d89e5e4/contract';
import startContract from '../../snapshots/e938fc3d336798fc4e4f6383306df97e2537db4fcbc3aa3b44c4ba299d89e5e4/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropDefault({ schema: 'public', table: 'UserProfile', column: 'updatedAt' }),
      this.dataTransform(endContract, 'typechange-UserProfile-updatedAt', {
        check: () => [],
        run: () => [
          sql`ALTER TABLE "public"."UserProfile" ALTER COLUMN "updatedAt" TYPE timestamptz USING "updatedAt"::timestamptz;`
        ],
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'UserProfile',
        column: 'updatedAt',
        options: {
          qualifiedTargetType: 'timestamptz',
          formatTypeExpected: 'timestamp with time zone',
          rawTargetTypeForLabel: 'timestamptz',
        },
      }),
      // Re-apply DEFAULT CURRENT_TIMESTAMP / NOW() so the column satisfies temporal.updatedAt() contract
      this.setDefault({
        schema: 'public',
        table: 'UserProfile',
        column: 'updatedAt',
        expression: 'CURRENT_TIMESTAMP',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
