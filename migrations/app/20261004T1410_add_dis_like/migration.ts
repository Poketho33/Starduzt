#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/8ef8f06dd0d48c1b5eb8e9573047363503383352d6da07f03958401bb29c0c66/contract';
import startContract from '../../snapshots/8ef8f06dd0d48c1b5eb8e9573047363503383352d6da07f03958401bb29c0c66/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/21233a7dc7c9d1f8be9b17069d2e9c4db09a35ddbdd461bfeaf279692d61fa31/contract';
import endContract from '../../snapshots/21233a7dc7c9d1f8be9b17069d2e9c4db09a35ddbdd461bfeaf279692d61fa31/contract.json' with { type: 'json' };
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
