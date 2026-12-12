const app = require('../src/app');
const { initDb } = require('../src/config/database');

let dbReadyPromise = null;

module.exports = async (req, res) => {
  if (!dbReadyPromise) {
    dbReadyPromise = initDb().catch((err) => {
      dbReadyPromise = null;
      throw err;
    });
  }
  await dbReadyPromise;
  return app(req, res);
};
