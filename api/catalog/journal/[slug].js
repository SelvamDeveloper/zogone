const data = require('../../_data.json');

module.exports = function handler(req, res) {
  const slug = req.query.slug;
  const post = (data.journal || []).find((p) => p.slug === slug && p.status !== 'draft');
  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }
  res.status(200).json(post);
};
