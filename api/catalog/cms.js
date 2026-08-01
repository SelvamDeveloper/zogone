const data = require('../_data.json');

module.exports = function handler(req, res) {
  res.status(200).json(
    data.cms || {
      heroSlides: [],
      promoTiles: [],
      bannerPair: [],
      sections: {},
      productLayout: {
        homeGridColumns: 2,
        shopGridColumns: 3,
        cardStyle: 'minimal',
        imageAspect: 'portrait',
        showEdition: true,
        showCompareAt: true,
      },
    },
  );
};
