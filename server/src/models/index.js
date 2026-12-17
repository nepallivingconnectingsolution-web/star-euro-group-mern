/*
|--------------------------------------------------------------------------
| DATABASE STRUCTURE (MongoDB collections)
|--------------------------------------------------------------------------
|   jobs               vacancies                  job.model.js
|   locations          countries / offices        location.model.js
|   applications       candidates                 application.model.js
|   contacts           enquiries                  contact.model.js
|   site_content       texts of each page         content.model.js
|   site_settings      Page Settings              content.model.js
|   languages          website languages          language.model.js
|   translations       edited translations        language.model.js
|   auto_translations  machine translations       language.model.js
|   admin_users        admin accounts             admin.model.js
|   password_reset_codes                          admin.model.js
|   audit_logs         who changed which job      system.model.js
|   system_meta        internal flags             system.model.js
|   counters           last number used          system.model.js
|   uploads.files / uploads.chunks   uploaded files (GridFS)
|
| Documents are found by their own "id" (e.g. "arc-welder-greece"); MongoDB's
| technical _id is never sent to the website.
*/
const { now } = require('./base');
const Job = require('./job.model');
const Location = require('./location.model');
const Application = require('./application.model');
const Contact = require('./contact.model');
const { SiteContent, SiteSetting } = require('./content.model');
const { Language, Translation, AutoTranslation } = require('./language.model');
const { AdminUser, LoginAttempt } = require('./admin.model');
const { AuditLog, Meta, Counter } = require('./system.model');

module.exports = {
  Job, Location, Application, Contact, SiteContent, SiteSetting, Language, Translation, AutoTranslation,
  AdminUser, LoginAttempt, AuditLog, Meta, Counter, now
};
