/* 1, 2, 3 ... for applications, contacts, admin_users, password_reset_codes */
const { Counter } = require('../models');

async function nextId(name) {
  const counter = await Counter.findOneAndUpdate(
    { name },
    { $inc: { value: 1 } },
    { upsert: true, returnDocument: 'after' }
  ).lean();
  return counter.value;
}

module.exports = { nextId };
