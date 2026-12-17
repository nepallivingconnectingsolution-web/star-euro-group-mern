/*
|--------------------------------------------------------------------------
| MODEL HELPERS
|--------------------------------------------------------------------------
| Every collection is defined with defineModel(): same options for all, so
| the documents keep the exact shape they had in the old database.
*/
const mongoose = require('mongoose');

mongoose.set('strictQuery', true);

const now = () => new Date().toISOString();
const text = { type: String, default: null };
const unique = { unique: true };
const stamps = {
  createdAt: { type: String, default: now },
  updatedAt: { type: String, default: now }
};
const { Mixed } = mongoose.Schema.Types;

function defineModel(name, collection, fields, indexes = []) {
  const schema = new mongoose.Schema(fields, {
    collection,
    versionKey: false,
    minimize: false, /* keep empty objects */
    id: false,       /* "id" is a real field here */
    autoIndex: false /* created once at start, see services/setup.service.js */
  });
  indexes.forEach(([keys, options]) => schema.index(keys, options));

  /* leave _id out of every result */
  schema.pre(/^find/, function hideTechnicalId() {
    if (!this.projection()) this.select({ _id: 0 });
  });

  return mongoose.model(name, schema);
}

module.exports = { mongoose, defineModel, now, text, unique, stamps, Mixed };
