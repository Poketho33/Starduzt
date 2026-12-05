#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/1414f76c84f1239eae77869884a914c97a492c3d8fcc638c11f88ef37a355014/contract';
import startContract from '../../snapshots/1414f76c84f1239eae77869884a914c97a492c3d8fcc638c11f88ef37a355014/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/08a3944dc9000c8a78923cc62111cb3bd2a37910f8edf19f7caf3c269152500a/contract';
import endContract from '../../snapshots/08a3944dc9000c8a78923cc62111cb3bd2a37910f8edf19f7caf3c269152500a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, placeholder } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropDefault({ schema: 'public', table: 'UserProfile', column: 'updatedAt' }),
      this.dataTransform(endContract, 'typechange-UserProfile-updatedAt', {
        check: () => `SELECT true`,
        run: () => `
          ALTER TABLE public."UserProfile" 
          ALTER COLUMN "updatedAt" TYPE timestamptz 
          USING NOW();
        `,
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
