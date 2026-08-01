const data = require('../_data.json');

module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'public, max-age=60');
  res.status(200).json(data.products);
};
