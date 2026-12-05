#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/02d92a96559fd42d29268f18bedac81ca033861c8cc672787b48c8e9269c514b/contract';
import endContract from '../../snapshots/02d92a96559fd42d29268f18bedac81ca033861c8cc672787b48c8e9269c514b/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e938fc3d336798fc4e4f6383306df97e2537db4fcbc3aa3b44c4ba299d89e5e4/contract';
import startContract from '../../snapshots/e938fc3d336798fc4e4f6383306df97e2537db4fcbc3aa3b44c4ba299d89e5e4/contract.json' with { type: 'json' };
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
