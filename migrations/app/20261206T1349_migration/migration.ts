#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/c19b5f8c1c4063b4c3f87037ff0abbe1e55c9a2f198fe686fae5739bacd65d16/contract';
import endContract from '../../snapshots/c19b5f8c1c4063b4c3f87037ff0abbe1e55c9a2f198fe686fae5739bacd65d16/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/dfc34efb0136987af086da39a2cacbac51fd888f3ef4be6a55362b1215730aa8/contract';
import startContract from '../../snapshots/dfc34efb0136987af086da39a2cacbac51fd888f3ef4be6a55362b1215730aa8/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'Activity',
        constraint: 'Activity_type_check_732a69a7',
      }),
      this.addColumn({
        schema: 'public',
        table: 'Activity',
        column: col('message', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.removeStoredValue({
        schema: 'public',
        table: 'Activity',
        column: 'type',
        value: 'liked',
        codecRef: { codecId: 'pg/text@1' },
        enumValue: { namespaceId: 'public', enum: 'activityType', member: 'liked' },
      }),
      this.removeStoredValue({
        schema: 'public',
        table: 'Activity',
        column: 'type',
        value: 'disliked',
        codecRef: { codecId: 'pg/text@1' },
        enumValue: { namespaceId: 'public', enum: 'activityType', member: 'disliked' },
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Activity',
        constraint: 'Activity_type_check_bb454263',
        expression: sql`"type" IN ('watchlisted', 'favorited', 'seen', 'rewatched', 'rating')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
