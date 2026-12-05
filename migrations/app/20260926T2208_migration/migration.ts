#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/7f2280fb8aeeb8e74f10a5f09271462f06ebe06ca814e18ef757e5a8fab7d117/contract';
import startContract from '../../snapshots/7f2280fb8aeeb8e74f10a5f09271462f06ebe06ca814e18ef757e5a8fab7d117/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/abea19b6043ad574d449645efc4c1db0b43092ccce61604af08bfbf26737041f/contract';
import endContract from '../../snapshots/abea19b6043ad574d449645efc4c1db0b43092ccce61604af08bfbf26737041f/contract.json' with { type: 'json' };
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
