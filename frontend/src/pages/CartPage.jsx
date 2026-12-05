import { useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../components/Modal.jsx';
import { formatPrice } from '../format.js';
import { useCart } from '../features/cart/CartProvider.jsx';
import QuantityControl from '../features/cart/QuantityControl.jsx';
import GoodsStatus from '../features/catalog/GoodsStatus.jsx';
import useGoods from '../features/catalog/useGoods.js';

export default function CartPage() {
  const { items, count, remove } = useCart();
  const { goods, status, retry } = useGoods();
  const [selected, setSelected] = useState([]);
  const [removeIds, setRemoveIds] = useState([]);
  const products = new Map(goods.map((product) => [product.id, product]));
  const selectedIds = items.filter((item) => selected.includes(item.productId)).map((item) => item.productId);
  const total = items.reduce((sum, item) => sum + (products.get(item.productId)?.priceRub ?? 0) * item.quantity, 0);
  const missing = items.some((item) => !products.has(item.productId));

  function confirmRemove() {
    remove(removeIds);
    setSelected((previous) => previous.filter((id) => !removeIds.includes(id)));
    setRemoveIds([]);
  }

  return (
    <section className="cart-page">
      <h1>Корзина</h1>
      {items.length === 0 ? (
        <div className="empty-state">
          <h2>Пока пусто</h2>
          <p>Ознакомьтесь с новинками и хитами на главной или найдите нужное в каталоге.</p>
          <Link className="button" to="/catalog">Перейти в каталог</Link>
          <Link className="text-button" to="/">Главная страница</Link>
        </div>
      ) : status !== 'ready' ? <GoodsStatus status={status} retry={retry} /> : (
        <>
          <div className="cart-toolbar">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={selectedIds.length === items.length}
                onChange={(event) => setSelected(event.target.checked ? items.map((item) => item.productId) : [])}
              />Выбрать все
            </label>
            {selectedIds.length > 0 && (
              <button className="text-button" onClick={() => setRemoveIds(selectedIds)}>Удалить выбранные</button>
            )}
          </div>
          {missing && <p className="notice" role="alert">Часть товаров больше недоступна. Удалите их из корзины.</p>}
          <ul className="cart-items">
            {items.map((item) => {
              const product = products.get(item.productId);
              const name = product?.name ?? 'Недоступный товар №' + item.productId;
              return (
                <li className="cart-row" key={item.productId} aria-label={name}>
                  <input
                    type="checkbox"
                    aria-label={'Выбрать — ' + name}
                    checked={selected.includes(item.productId)}
                    onChange={(event) => setSelected((previous) => event.target.checked
                      ? [...previous, item.productId] : previous.filter((id) => id !== item.productId))}
                  />
                  {product
                    ? <img src={product.imageUrl} alt="" />
                    : <span className="missing-image" aria-hidden="true">—</span>}
                  <p>{name}</p>
                  {product
                    ? <QuantityControl productId={item.productId} productName={name} onRemove={() => setRemoveIds([item.productId])} />
                    : <span>{item.quantity} шт.</span>}
                  <strong>{product ? formatPrice(product.priceRub * item.quantity) : 'Цена недоступна'}</strong>
                  <button className="text-button" onClick={() => setRemoveIds([item.productId])} aria-label={'Удалить — ' + name}>Удалить</button>
                </li>
              );
            })}
          </ul>
          <p className="cart-total" role="status">Товаров — {count}. Сумма — {formatPrice(total)}{missing ? ' без недоступных товаров' : ''}</p>
        </>
      )}
      {removeIds.length > 0 && (
        <Modal
          title={removeIds.length === 1 ? 'Удалить товар?' : 'Удалить товары?'}
          onClose={() => setRemoveIds([])}
          actions={<>
            <button className="text-button" onClick={() => setRemoveIds([])}>Отмена</button>
            <button className="button" onClick={confirmRemove}>Да, удалить</button>
          </>}
        >
          <p>Вы действительно хотите удалить выбранные товары из корзины?</p>
        </Modal>
      )}
    </section>
  );
}
