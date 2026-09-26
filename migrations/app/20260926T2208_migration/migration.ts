#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/1498e342814d3fe1e60c89ef62e0f7998c78e79632ec106a71038c48ba7f3cc8/contract';
import startContract from '../../snapshots/1498e342814d3fe1e60c89ef62e0f7998c78e79632ec106a71038c48ba7f3cc8/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/cadfc390f0af03bdf452ba577075f70dbd58666ab9811127fef91402b99323e0/contract';
import endContract from '../../snapshots/cadfc390f0af03bdf452ba577075f70dbd58666ab9811127fef91402b99323e0/contract.json' with { type: 'json' };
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
