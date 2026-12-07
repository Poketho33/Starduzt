#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/5666954c5e9672fa7aaade1fb0f48bb2f0d2603c34a31a2f5fb0c9cc1d6323a9/contract';
import endContract from '../../snapshots/5666954c5e9672fa7aaade1fb0f48bb2f0d2603c34a31a2f5fb0c9cc1d6323a9/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/70260a968beaffeab097639688b10db88b8716ed68e57eef174adae3aec3b5ad/contract';
import startContract from '../../snapshots/70260a968beaffeab097639688b10db88b8716ed68e57eef174adae3aec3b5ad/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'UserProfile',
        column: col('canBeFeatured', 'bool', {
          notNull: true,
          default: lit(false),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
