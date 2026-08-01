const data = require('../_data.json');

module.exports = function handler(req, res) {
  res.status(200).json(data.collections);
};
