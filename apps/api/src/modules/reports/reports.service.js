const db = require('../../database/database-adapter');

const FORMULA_TRIGGER_RE = /^[\t\r ]*[=+\-@\t\r]/;

/**
 * Escapes an RFC-4180 CSV cell and neutralizes spreadsheet formula injection.
 */
function formatCsvCell(value, alwaysQuote = false) {
  if (value === null || value === undefined) {
    return alwaysQuote ? '""' : '';
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return alwaysQuote ? '""' : '';
    }
    return String(value);
  }
  let text = String(value);
  if (FORMULA_TRIGGER_RE.test(text)) {
    text = `'${text}`;
  }
  if (alwaysQuote || /[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

class ReportsService {
  formatCsvCell(value, alwaysQuote = false) {
    return formatCsvCell(value, alwaysQuote);
  }

  async generateNetworkSlaCsv() {
    const nodes = await db.query('network_nodes');
    const headers = 'Node Name,Hostname,IP Address,Status,Latency (ms),Packet Loss (%),Uptime (%)\n';
    const rows = nodes
      .map(n => [
        formatCsvCell(n.name, true),
        formatCsvCell(n.hostname, true),
        formatCsvCell(n.ipAddress, true),
        formatCsvCell(n.status, true),
        formatCsvCell(n.latencyMs ?? 0),
        formatCsvCell(n.packetLossPercent ?? 0),
        formatCsvCell(n.uptimePercent ?? 99.9)
      ].join(','))
      .join('\n');
    return headers + rows;
  }

  async generateFleetTelemetryCsv() {
    const devices = await db.query('devices');
    const headers = 'Device ID,Name,Type,Status,Battery (%),Latitude,Longitude,Speed (km/h),Last Seen\n';
    const rows = devices
      .map(d => [
        formatCsvCell(d.deviceId, true),
        formatCsvCell(d.name, true),
        formatCsvCell(d.type, true),
        formatCsvCell(d.status, true),
        formatCsvCell(d.batteryLevel ?? 100),
        formatCsvCell(d.latitude),
        formatCsvCell(d.longitude),
        formatCsvCell(d.speedKph ?? 0),
        formatCsvCell(d.lastSeenAt, true)
      ].join(','))
      .join('\n');
    return headers + rows;
  }
}

module.exports = new ReportsService();
