const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const app = require('../app');
const { signToken } = require('../middleware/auth');
const { getDepartmentCodeForCategory, calculateSlaDueAt } = require('../services/routingService');
const { hammingDistanceHex, evaluateDuplicate } = require('../services/duplicateService');
const { nextEscalatedPriority } = require('../services/escalationService');
const { normalizeCategory, normalizePriority } = require('../services/aiService');
const complaintModel = require('../models/complaintModel');
const incidentModel = require('../models/incidentModel');

function requestJson(server, method, path, headers = {}, bodyObj = null) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const payload = bodyObj ? JSON.stringify(bodyObj) : null;
    const reqHeaders = { ...headers };
    if (payload) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path,
        method,
        headers: reqHeaders,
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            body: body ? JSON.parse(body) : null,
          });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test('routingService maps categories to departments and computes SLA', () => {
  assert.equal(getDepartmentCodeForCategory('pothole'), 'ROADS');
  assert.equal(getDepartmentCodeForCategory('road_damage'), 'ROADS');
  assert.equal(getDepartmentCodeForCategory('garbage'), 'SANITATION');
  assert.equal(getDepartmentCodeForCategory('sanitation'), 'SANITATION');
  assert.equal(getDepartmentCodeForCategory('water_leak'), 'WATER');
  assert.equal(getDepartmentCodeForCategory('water_supply'), 'WATER');
  assert.equal(getDepartmentCodeForCategory('streetlight_outage'), 'ELECTRICAL');
  assert.equal(getDepartmentCodeForCategory('electricity'), 'ELECTRICAL');
  assert.equal(getDepartmentCodeForCategory('drainage_blockage'), 'DRAINAGE');
  assert.equal(getDepartmentCodeForCategory('open_manhole'), 'SAFETY');
  assert.equal(getDepartmentCodeForCategory('other_civic_issues'), 'GENERAL');
  assert.equal(getDepartmentCodeForCategory('unknown_issue'), 'GENERAL');

  const base = new Date('2026-01-01T00:00:00.000Z');
  const dueCritical = calculateSlaDueAt('critical', base);
  assert.equal(dueCritical.toISOString(), '2026-01-01T06:00:00.000Z');
});

test('aiService normalizers handle categories and priorities', () => {
  assert.equal(normalizeCategory('Road Damage'), 'road_damage');
  assert.equal(normalizeCategory('Other Civic Issues'), 'other_civic_issues');
  assert.equal(normalizePriority('HIGH'), 'high');
  assert.equal(normalizePriority('MID'), 'medium');
  assert.equal(normalizePriority('invalid'), 'medium');
});

test('hammingDistanceHex computes 64-bit pHash distance accurately', () => {
  assert.equal(hammingDistanceHex('0000000000000000', '0000000000000000'), 0);
  assert.equal(hammingDistanceHex('0000000000000000', '000000000000000f'), 4);
  assert.equal(hammingDistanceHex('ffffffffffffffff', '0000000000000000'), 64);
  assert.equal(hammingDistanceHex('abc', 'abcd'), Infinity);
});

test('evaluateDuplicate applies exact SHA-256, pHash, and GPS matching rules', async (t) => {
  const origSha = complaintModel.findByExactSha256;
  const origPhash = complaintModel.findRecentPhashes;
  const origNearby = incidentModel.findNearbyIncidents;

  t.after(() => {
    complaintModel.findByExactSha256 = origSha;
    complaintModel.findRecentPhashes = origPhash;
    incidentModel.findNearbyIncidents = origNearby;
  });

  // 1. Exact SHA-256 match -> flag_review
  complaintModel.findByExactSha256 = async () => ({
    id: 'c1',
    complaint_code: 'CIV-001',
    incident_id: 'i1',
    incident_code: 'INC-001',
  });
  let res = await evaluateDuplicate({
    sha256: 'abc',
    phash: null,
    category: 'pothole',
    latitude: 12.97,
    longitude: 77.59,
  });
  assert.equal(res.decision, 'flag_review');
  assert.equal(res.matchType, 'exact_sha256');

  // 2. pHash distance <= 5 -> link_duplicate
  complaintModel.findByExactSha256 = async () => null;
  complaintModel.findRecentPhashes = async () => [
    {
      id: 'c2',
      complaint_code: 'CIV-002',
      incident_id: 'i2',
      incident_code: 'INC-002',
      image_phash: '0000000000000003', // distance 2 from 000...000
    },
  ];
  res = await evaluateDuplicate({
    sha256: 'def',
    phash: '0000000000000000',
    category: 'pothole',
    latitude: 12.97,
    longitude: 77.59,
  });
  assert.equal(res.decision, 'link_duplicate');
  assert.equal(res.matchType, 'phash_similar');
  assert.equal(res.score, 2);

  // 3. pHash distance 6..10 -> flag_review
  complaintModel.findRecentPhashes = async () => [
    {
      id: 'c3',
      complaint_code: 'CIV-003',
      incident_id: 'i3',
      incident_code: 'INC-003',
      image_phash: '00000000000000ff', // distance 8 from 000...000
    },
  ];
  res = await evaluateDuplicate({
    sha256: 'def',
    phash: '0000000000000000',
    category: 'pothole',
    latitude: 12.97,
    longitude: 77.59,
  });
  assert.equal(res.decision, 'flag_review');
  assert.equal(res.matchType, 'phash_review');
  assert.equal(res.score, 8);

  // 4. pHash > 10, nearby GPS + category -> gps_category
  complaintModel.findRecentPhashes = async () => [];
  incidentModel.findNearbyIncidents = async () => [
    { id: 'i4', incident_code: 'INC-004', distance_meters: 42.4 },
  ];
  res = await evaluateDuplicate({
    sha256: 'ghi',
    phash: null,
    category: 'pothole',
    latitude: 12.97,
    longitude: 77.59,
  });
  assert.equal(res.decision, 'link_duplicate');
  assert.equal(res.matchType, 'gps_category');
  assert.equal(res.score, 42);
});

test('escalationService bumps priority levels', () => {
  assert.equal(nextEscalatedPriority('low'), 'medium');
  assert.equal(nextEscalatedPriority('medium'), 'high');
  assert.equal(nextEscalatedPriority('high'), 'critical');
  assert.equal(nextEscalatedPriority('critical'), 'critical');
});

test('Express HTTP endpoints enforce auth, roles, and health check', async () => {
  const server = app.listen(0);
  try {
    const health = await requestJson(server, 'GET', '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');

    const unauth = await requestJson(server, 'GET', '/api/complaints/my');
    assert.equal(unauth.status, 401);

    const citizenToken = signToken({
      id: 'user-1',
      role: 'citizen',
      email: 'citizen@civicai.local',
      department_id: null,
    });
    const forbidden = await requestJson(server, 'GET', '/api/incidents', {
      Authorization: `Bearer ${citizenToken}`,
    });
    assert.equal(forbidden.status, 403);

    const missing = await requestJson(server, 'GET', '/api/does-not-exist');
    assert.equal(missing.status, 404);

    const aiCallback = await requestJson(
      server,
      'POST',
      '/api/ai/complaint-analysis-result',
      {},
      { complaint_id: 'CIV-001', department: 'Road Department', priority: 'HIGH' }
    );
    assert.equal(aiCallback.status, 200);
    assert.equal(aiCallback.body.accepted, true);
    assert.equal(aiCallback.body.complaint_id, 'CIV-001');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
