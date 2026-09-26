#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/1498e342814d3fe1e60c89ef62e0f7998c78e79632ec106a71038c48ba7f3cc8/contract';
import startContract from '../../snapshots/1498e342814d3fe1e60c89ef62e0f7998c78e79632ec106a71038c48ba7f3cc8/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/3983ff416908e2fcd0f4351ecfabe86b8485806261a5661f6df61511bd6664ea/contract';
import endContract from '../../snapshots/3983ff416908e2fcd0f4351ecfabe86b8485806261a5661f6df61511bd6664ea/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropDefault({ schema: 'public', table: 'UserProfile', column: 'id' })];
  }
}

MigrationCLI.run(import.meta.url, M);
