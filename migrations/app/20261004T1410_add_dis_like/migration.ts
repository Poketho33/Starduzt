#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/708a95dfc79974e173564ddeab9ce7ecea6098e40bde9234dcb44fa08632e16c/contract';
import startContract from '../../snapshots/708a95dfc79974e173564ddeab9ce7ecea6098e40bde9234dcb44fa08632e16c/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/f5c7dc44d0ac876c15fde100cd85b02230cd95daf323fb851907538494f25ae1/contract';
import endContract from '../../snapshots/f5c7dc44d0ac876c15fde100cd85b02230cd95daf323fb851907538494f25ae1/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'Activity',
        constraint: 'Activity_type_check_9b9452b1',
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProfileMovie',
        column: col('rating', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Activity',
        constraint: 'Activity_type_check_732a69a7',
        expression:
          "\"type\" IN ('watchlisted', 'favorited', 'seen', 'rewatched', 'liked', 'disliked')",
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'ProfileMovie',
        constraint: 'ProfileMovie_rating_check_9a620f1c',
        expression: "\"rating\" IN ('liked', 'disliked')",
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileMovie',
        index: 'ProfileMovie_movieId_rating_idx_14d11e74',
        columns: ['movieId', 'rating'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileMovie',
        index: 'ProfileMovie_userProfileId_rating_idx_aaf69fbc',
        columns: ['userProfileId', 'rating'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
