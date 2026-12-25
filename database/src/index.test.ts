import assert from 'node:assert/strict';
import test from 'node:test';
import { DATABASE_ENVIRONMENTS, resolveDatabaseName } from './index';

test('resolveDatabaseName maps environments deterministically', () => {
  assert.equal(resolveDatabaseName('development'), DATABASE_ENVIRONMENTS.development);
  assert.equal(resolveDatabaseName('production'), DATABASE_ENVIRONMENTS.production);
  assert.equal(resolveDatabaseName('test'), 'shyama_test');
});
