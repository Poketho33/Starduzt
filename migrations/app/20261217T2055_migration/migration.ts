#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/482a22b6ad40a58de3f193fab313bd76c4767f57e663829aff40676b1ac22f44/contract';
import endContract from '../../snapshots/482a22b6ad40a58de3f193fab313bd76c4767f57e663829aff40676b1ac22f44/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/abf71be821a0d8ef5eb93637003240ef85cec8d69ecc729e79432743b944a815/contract';
import startContract from '../../snapshots/abf71be821a0d8ef5eb93637003240ef85cec8d69ecc729e79432743b944a815/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'neon_auth' }),
      this.addForeignKey({
        schema: 'public',
        table: 'UserProfile',
        foreignKey: {
          name: 'UserProfile_userId_fkey',
          columns: ['userId'],
          references: { schema: 'neon_auth', table: 'user', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
