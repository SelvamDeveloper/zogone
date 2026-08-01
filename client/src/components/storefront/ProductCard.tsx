import { Link } from 'react-router-dom';
import type { Product } from '../../types/catalog';
import { paths } from '../../routes/paths';
import { formatMoney } from '../../utils/formatMoney';
import './ProductCard.css';

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  const image = product.images[0];
  return (
    <article className="zg-product-card">
      <Link to={paths.product(product.slug)} className="zg-product-card__media">
        <img src={image.url} alt={image.alt} loading="lazy" width={600} height={750} />
        {product.compareAtPrice ? <span className="zg-product-card__badge">Limited</span> : null}
      </Link>
      <div className="zg-product-card__body">
        <p className="zg-product-card__meta">{product.edition || product.category}</p>
        <h3 className="zg-product-card__title">
          <Link to={paths.product(product.slug)}>{product.name}</Link>
        </h3>
        <p className="zg-product-card__price">
          <span>{formatMoney(product.price, product.currency)}</span>
          {product.compareAtPrice ? (
            <s>{formatMoney(product.compareAtPrice, product.currency)}</s>
          ) : null}
        </p>
      </div>
    </article>
  );
}
