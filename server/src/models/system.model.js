/*
 * Internal collections.
 *   audit_logs  who changed which job
 *   system_meta internal flags (one-time steps that were already done)
 *   counters    last number used (applications 1, 2, 3 ...)
 */
const { defineModel, text, unique, now, Mixed } = require('./base');

const AuditLog = defineModel('AuditLog', 'audit_logs', {
  adminEmail: text,
  action: { type: String, required: true },
  entityType: text,
  entityId: text,
  details: { type: Mixed, default: null },
  ipAddress: text,
  userAgent: text,
  createdAt: { type: String, default: now }
}, [[{ createdAt: -1 }]]);

const Meta = defineModel('Meta', 'system_meta', {
  key: { type: String, required: true },
  value: text,
  updatedAt: { type: String, default: now }
}, [[{ key: 1 }, unique]]);

const Counter = defineModel('Counter', 'counters', {
  name: { type: String, required: true },
  value: { type: Number, default: 0 }
}, [[{ name: 1 }, unique]]);

module.exports = { AuditLog, Meta, Counter };
