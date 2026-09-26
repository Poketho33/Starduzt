#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/591c64252247be97905b4bd584695a32f81151fc195300a9951012f99d62dd5e/contract';
import endContract from '../../snapshots/591c64252247be97905b4bd584695a32f81151fc195300a9951012f99d62dd5e/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/8bddc1cfd60d4169128f5cf7777b9d4cc92584a2800692190650fd1ca88d9ece/contract';
import startContract from '../../snapshots/8bddc1cfd60d4169128f5cf7777b9d4cc92584a2800692190650fd1ca88d9ece/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropDefault({ schema: 'public', table: 'UserProfile', column: 'updatedAt' }),
      this.dataTransform(endContract, 'typechange-UserProfile-updatedAt', {
        // Return an empty array or condition check
        check: () => [],
        // Provide the SQL transformation needed to cast the column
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
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
