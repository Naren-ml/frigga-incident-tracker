import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../app.js';
import Incident from '../models/Incident.js';

let mongod;

// ---- Setup / Teardown -------------------------------------------------------
// Isolated in-memory MongoDB only: no Atlas, no .env / MONGO_URI is used.
before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Incident.deleteMany({});
});

// ---- Tests ------------------------------------------------------------------
describe('POST /api/incidents', () => {
  test('valid minimal creation returns 201 with defaults', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .send({ title: 'API timeout', service: 'payments', owner: 'alice' })
      .expect(201);

    assert.equal(res.body.success, true);
    assert.ok(res.body.data._id);
    assert.equal(res.body.data.title, 'API timeout');
    assert.equal(res.body.data.service, 'payments');
    assert.equal(res.body.data.owner, 'alice');
    // Schema defaults from models/Incident.js
    assert.equal(res.body.data.environment, 'production');
    assert.equal(res.body.data.severity, 'medium');
    assert.equal(res.body.data.status, 'open');
    assert.equal(res.body.data.notes, '');
  });

  test('valid explicit enums are persisted', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .send({
        title: 'DB latency spike',
        service: 'orders',
        owner: 'bob',
        environment: 'staging',
        severity: 'critical',
        status: 'investigating',
        notes: 'pg_stat_activity shows locks',
      })
      .expect(201);

    assert.equal(res.body.success, true);
    assert.equal(res.body.data.environment, 'staging');
    assert.equal(res.body.data.severity, 'critical');
    assert.equal(res.body.data.status, 'investigating');
    assert.equal(res.body.data.notes, 'pg_stat_activity shows locks');
  });

  test('missing title returns 400 with field-specific message', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .send({ service: 'payments', owner: 'alice' })
      .expect(400);

    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Incident title is required/);
  });

  test('missing service returns 400 with field-specific message', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .send({ title: 'API timeout', owner: 'alice' })
      .expect(400);

    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Affected service name is required/);
  });

  test('missing owner returns 400 with field-specific message', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .send({ title: 'API timeout', service: 'payments' })
      .expect(400);

    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Assigned engineer is required/);
  });

  test('invalid status enum returns 400 with enum message', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .send({
        title: 'API timeout',
        service: 'payments',
        owner: 'alice',
        status: 'closed',
      })
      .expect(400);

    assert.equal(res.body.success, false);
    // Mongoose enum validator: `"closed" is not a valid enum value for path \`status\`.`
    assert.match(res.body.message, /status/);
  });

  test('empty body returns 400 with all required field messages', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .send({})
      .expect(400);

    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Incident title is required/);
    assert.match(res.body.message, /Affected service name is required/);
    assert.match(res.body.message, /Assigned engineer is required/);
  });
});
