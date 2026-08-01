const data = require('../../_data.json');

module.exports = function handler(req, res) {
  const slug = req.query.slug;
  const product = data.products.find((p) => p.slug === slug);
  if (!product) {
    res.status(404).json({ message: 'Product not found' });
    return;
  }
  res.status(200).json(product);
};
