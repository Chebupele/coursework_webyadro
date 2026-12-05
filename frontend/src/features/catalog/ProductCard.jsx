const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});
const rating = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

export default function ProductCard({ product }) {
  return (
    <article className="product-card" aria-label={product.name}>
      <div className="product-image">
        <img src={product.imageUrl} alt={product.name} loading="lazy" />
        <div className="product-labels">
          {product.isNew && <span className="label-new">Новинка</span>}
          {product.isHit && <span className="label-hit">Хит</span>}
        </div>
      </div>
      <p className="product-price">{rubles.format(product.priceRub)}</p>
      <h3 className="product-name" title={product.name}>{product.name}</h3>
      <p className="product-rating" aria-label={'Рейтинг ' + rating.format(product.rating) + ' из 5'}>
        <span aria-hidden="true">★</span> {rating.format(product.rating)}
      </p>
    </article>
  );
}
