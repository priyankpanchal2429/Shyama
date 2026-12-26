import assert from 'node:assert/strict';
import test from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import {
  AdminModel,
  AvailabilityRuleModel,
  connectDatabase,
  disconnectDatabase,
  resolveDatabaseName,
  seedInitialDatabase,
  SettingsModel,
  UserModel,
} from './index';

test('resolveDatabaseName maps environments deterministically', () => {
  assert.equal(resolveDatabaseName('development'), 'shyama_dev');
  assert.equal(resolveDatabaseName('production'), 'shyama_prod');
  assert.equal(resolveDatabaseName('test'), 'shyama_test');
  assert.equal(resolveDatabaseName(undefined), 'shyama_dev');
});

test('MongoDB schemas, unique indexes, and idempotent seeding work cleanly in memory', async () => {
  const mongod = await MongoMemoryServer.create();
  try {
    await connectDatabase({ uri: mongod.getUri(), dbName: 'shyama_test' });
    await Promise.all([
      UserModel.syncIndexes(),
      AdminModel.syncIndexes(),
      SettingsModel.syncIndexes(),
      AvailabilityRuleModel.syncIndexes(),
    ]);

    const firstSeed = await seedInitialDatabase({
      fullName: 'Shyama Owner',
      userId: 'krishna',
      passwordHash: '$2b$12$hashed_owner_placeholder_value',
    });
    assert.equal(firstSeed.settingsCreated, true);
    assert.equal(firstSeed.availabilityCreated, true);
    assert.equal(firstSeed.ownerAction, 'created');
    assert.equal(firstSeed.ownerUserId, 'krishna');

    // Second run must be idempotent and never recreate or overwrite defaults
    const secondSeed = await seedInitialDatabase({
      fullName: 'Another Owner',
      userId: 'other_owner',
      passwordHash: '$2b$12$another_hash',
    });
    assert.equal(secondSeed.settingsCreated, false);
    assert.equal(secondSeed.availabilityCreated, false);
    assert.equal(secondSeed.ownerAction, 'already_exists');
    assert.equal(secondSeed.ownerUserId, 'krishna');

    // Verify phone uniqueness constraint on UserModel
    await UserModel.create({
      fullName: 'Asha Mehta',
      phoneNumber: '+919876543210',
      dateOfBirth: '1997-04-12',
      passwordHash: 'hash1',
      isPhoneVerified: true,
      isActive: true,
    });

    await assert.rejects(
      () =>
        UserModel.create({
          fullName: 'Duplicate User',
          phoneNumber: '+919876543210',
          dateOfBirth: '1998-05-10',
          passwordHash: 'hash2',
          isPhoneVerified: true,
          isActive: true,
        }),
      (err: unknown) => (err as { code?: number }).code === 11000
    );
  } finally {
    await disconnectDatabase();
    await mongod.stop();
  }
});
