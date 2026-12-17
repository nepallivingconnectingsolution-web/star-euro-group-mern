/* applications: candidates who applied for a job (their files are in the file storage) */
const { defineModel, text, unique, stamps } = require('./base');

module.exports = defineModel('Application', 'applications', {
  id: { type: Number, required: true },
  jobId: text,
  fullName: { type: String, required: true },
  phone: text,
  email: text,
  position: text,
  passport: text,
  cvPath: text,
  experienceCertificatePath: text,
  photoPath: text,
  workingVideoPath: text,
  status: { type: String, default: 'new' }, /* new | reviewing | shortlisted | interview | selected | rejected | hired | archived */
  notes: text,
  assignedTo: text,
  interviewDate: text,
  rejectionReason: text,
  internalRating: { type: Number, default: null },
  deletedAt: text,
  ...stamps
}, [[{ id: 1 }, unique], [{ createdAt: -1 }]]);
