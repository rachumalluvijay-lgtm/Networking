const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

describe('ReportsService CSV quoting and formula injection protection', () => {
  let tmpDir;
  let db;
  let reportsService;

  before(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'geonet-csv-test-'));
    process.env.DB_FILE = path.join(tmpDir, 'db.json');
    db = require('../../apps/api/src/database/database-adapter');
    reportsService = require('../../apps/api/src/modules/reports/reports.service');
  });

  after(() => {
    delete process.env.DB_FILE;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('escapes embedded quotes, commas, and newlines per RFC-4180', () => {
    assert.equal(reportsService.formatCsvCell('Core "Alpha", West\nDC', true), '"Core ""Alpha"", West\nDC"');
    assert.equal(reportsService.formatCsvCell(null, true), '""');
    assert.equal(reportsService.formatCsvCell(undefined, false), '');
    assert.equal(reportsService.formatCsvCell(-122.4194), '-122.4194');
    assert.equal(reportsService.formatCsvCell(0), '0');
  });

  it('neutralizes spreadsheet formula injection payloads in string cells', () => {
    assert.equal(reportsService.formatCsvCell("=cmd|'/C calc'!A0", true), `"'=cmd|'/C calc'!A0"`);
    assert.equal(reportsService.formatCsvCell('+SUM(A1:A2)', true), `"'+SUM(A1:A2)"`);
    assert.equal(reportsService.formatCsvCell('-2+3', true), `"'-2+3"`);
    assert.equal(reportsService.formatCsvCell('@SUM(1+1)', true), `"'@SUM(1+1)"`);
    assert.equal(reportsService.formatCsvCell('  =1+1', true), `"'  =1+1"`);
  });

  it('preserves zero metrics and sanitizes network SLA CSV rows', async () => {
    await db.insert('network_nodes', {
      id: 'node-csv-1',
      name: '=HYPERLINK("http://evil","Core")',
      hostname: 'gw-"prod".local',
      ipAddress: '10.0.0.1',
      status: 'OFFLINE',
      latencyMs: 0,
      packetLossPercent: 0,
      uptimePercent: 0
    });

    const csv = await reportsService.generateNetworkSlaCsv();
    const lines = csv.split('\n');
    assert.equal(lines.length, 2);
    assert.equal(
      lines[1],
      `"'=HYPERLINK(""http://evil"",""Core"")","gw-""prod"".local","10.0.0.1","OFFLINE",0,0,0`
    );
  });

  it('preserves negative coordinates, zero battery/speed, and neutralizes device names in fleet CSV', async () => {
    await db.insert('devices', {
      id: 'dev-csv-1',
      deviceId: 'DEV-001',
      name: '+Malicious "Tracker"',
      type: 'GPS_TRACKER',
      status: 'OFFLINE',
      batteryLevel: 0,
      latitude: 37.7749,
      longitude: -122.4194,
      speedKph: 0,
      lastSeenAt: '2026-09-09T08:00:00Z'
    });

    const csv = await reportsService.generateFleetTelemetryCsv();
    const lines = csv.split('\n');
    assert.equal(lines.length, 2);
    assert.equal(
      lines[1],
      `"DEV-001","'+Malicious ""Tracker""","GPS_TRACKER","OFFLINE",0,37.7749,-122.4194,0,"2026-09-09T08:00:00Z"`
    );
  });
});
