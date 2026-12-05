#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/85528869986d84e203a8eecce87b413d3dd8ab22ef98c89e91fb0eeaeedcf6d7/contract';
import endContract from '../../snapshots/85528869986d84e203a8eecce87b413d3dd8ab22ef98c89e91fb0eeaeedcf6d7/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b2eb965820d6656343a4d015c35fdd543440fe68ee39c1ee3b548531a7141122/contract';
import startContract from '../../snapshots/b2eb965820d6656343a4d015c35fdd543440fe68ee39c1ee3b548531a7141122/contract.json' with { type: 'json' };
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
