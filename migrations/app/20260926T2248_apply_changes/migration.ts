#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/6b5b66bbb5b7eef3a369e81ffbc1bd0ce0c4382dc70694a46a75df1cc609934c/contract';
import endContract from '../../snapshots/6b5b66bbb5b7eef3a369e81ffbc1bd0ce0c4382dc70694a46a75df1cc609934c/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/8bddc1cfd60d4169128f5cf7777b9d4cc92584a2800692190650fd1ca88d9ece/contract';
import startContract from '../../snapshots/8bddc1cfd60d4169128f5cf7777b9d4cc92584a2800692190650fd1ca88d9ece/contract.json' with { type: 'json' };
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
