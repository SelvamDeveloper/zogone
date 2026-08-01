module.exports = function handler(req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'zogone-api',
    time: new Date().toISOString(),
  });
};
