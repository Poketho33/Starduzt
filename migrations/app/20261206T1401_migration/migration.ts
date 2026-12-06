#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/70260a968beaffeab097639688b10db88b8716ed68e57eef174adae3aec3b5ad/contract';
import endContract from '../../snapshots/70260a968beaffeab097639688b10db88b8716ed68e57eef174adae3aec3b5ad/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/c19b5f8c1c4063b4c3f87037ff0abbe1e55c9a2f198fe686fae5739bacd65d16/contract';
import startContract from '../../snapshots/c19b5f8c1c4063b4c3f87037ff0abbe1e55c9a2f198fe686fae5739bacd65d16/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropColumn({ schema: 'public', table: 'Activity', column: 'message' }),
      this.addColumn({
        schema: 'public',
        table: 'Activity',
        column: col('rating', 'int2', { codecRef: { codecId: 'pg/int2@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
