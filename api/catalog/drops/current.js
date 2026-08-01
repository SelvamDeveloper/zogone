const data = require('../../_data.json');

module.exports = function handler(req, res) {
  const current =
    data.collections.find((c) => c.status === 'live') || data.collections[0] || null;
  res.status(200).json(current);
};
