import { Link } from 'react-router-dom';
import type { Product, ProductLayoutSettings } from '../../types/catalog';
import { paths } from '../../routes/paths';
import { formatMoney } from '../../utils/formatMoney';
import './ProductCard.css';

type Props = {
  product: Product;
  layout?: ProductLayoutSettings;
};

export default function ProductCard({ product, layout }: Props) {
  const image = product.images[0];
  const cardStyle = layout?.cardStyle || 'minimal';
  const aspect = layout?.imageAspect || 'portrait';
  const showEdition = layout?.showEdition !== false;
  const showCompareAt = layout?.showCompareAt !== false;

  return (
    <article
      className={`zg-product-card zg-product-card--${cardStyle} zg-product-card--aspect-${aspect}`}
    >
      <Link to={paths.product(product.slug)} className="zg-product-card__media">
        <img src={image.url} alt={image.alt} loading="lazy" width={600} height={750} />
        {showCompareAt && product.compareAtPrice ? (
          <span className="zg-product-card__badge">Limited</span>
        ) : null}
      </Link>
      <div className="zg-product-card__body">
        {showEdition ? (
          <p className="zg-product-card__meta">{product.edition || product.category}</p>
        ) : null}
        <h3 className="zg-product-card__title">
          <Link to={paths.product(product.slug)}>{product.name}</Link>
        </h3>
        <p className="zg-product-card__price">
          <span>{formatMoney(product.price, product.currency)}</span>
          {showCompareAt && product.compareAtPrice ? (
            <s>{formatMoney(product.compareAtPrice, product.currency)}</s>
          ) : null}
        </p>
      </div>
    </article>
  );
}
