#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/94644a0d946f39ca6a9c312a144fccca55d642d12caf7c7b4a54d25d7cb3fa32/contract';
import endContract from '../../snapshots/94644a0d946f39ca6a9c312a144fccca55d642d12caf7c7b4a54d25d7cb3fa32/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b2eb965820d6656343a4d015c35fdd543440fe68ee39c1ee3b548531a7141122/contract';
import startContract from '../../snapshots/b2eb965820d6656343a4d015c35fdd543440fe68ee39c1ee3b548531a7141122/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropDefault({ schema: 'public', table: 'UserProfile', column: 'createdAt' }),
      this.dropDefault({ schema: 'public', table: 'UserProfile', column: 'updatedAt' }),

      // 1. Convert createdAt & re-apply SQL default
      this.dataTransform(endContract, 'typechange-UserProfile-createdAt', {
        check: () => [],
        run: () => [
          sql`ALTER TABLE "public"."UserProfile" ALTER COLUMN "createdAt" TYPE timestamptz(6) USING "createdAt"::timestamptz(6);`,
          sql`ALTER TABLE "public"."UserProfile" ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP;`
        ],
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'UserProfile',
        column: 'createdAt',
        options: {
          qualifiedTargetType: 'timestamptz',
          formatTypeExpected: 'timestamp with time zone',
          rawTargetTypeForLabel: 'timestamptz',
        },
      }),

      // 2. Convert updatedAt & re-apply SQL default
      this.dataTransform(endContract, 'typechange-UserProfile-updatedAt', {
        check: () => [],
        run: () => [
          sql`ALTER TABLE "public"."UserProfile" ALTER COLUMN "updatedAt" TYPE timestamptz(6) USING "updatedAt"::timestamptz(6);`,
          sql`ALTER TABLE "public"."UserProfile" ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP;`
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

      // 3. Declare new defaults for Contract Validation
      this.setDefault({
        schema: 'public',
        table: 'UserProfile',
        column: 'createdAt',
        defaultSql: 'CURRENT_TIMESTAMP',
      }),
      this.setDefault({
        schema: 'public',
        table: 'UserProfile',
        column: 'updatedAt',
        defaultSql: 'CURRENT_TIMESTAMP',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
