import { Router } from 'express';
import { badRequest } from '../errors.js';
import { requireSession } from '../middleware/session.js';
import { getGoodsMap } from '../services/goods.js';
import { createOrder, listOrders } from '../services/orders.js';
import { parseOrderRequest } from '../validation.js';

const orders = Router();

orders.use('/orders', requireSession);

orders.get('/orders', async (request, response) => {
  response.json(await listOrders(request.session.user.id));
});

orders.post('/orders', async (request, response) => {
  const data = parseOrderRequest(request.body);
  const goodsMap = await getGoodsMap();

  let totalRub = 0;
  let itemCount = 0;
  const lines = data.items.map(({ productId, quantity }) => {
    const product = goodsMap.get(productId);
    if (!product) throw badRequest(`Товар ${productId} не найден`);
    totalRub += product.priceRub * quantity;
    itemCount += quantity;
    return { productId, name: product.name, priceRub: product.priceRub, quantity };
  });

  const order = await createOrder(request.session.user.id, {
    items: lines,
    phone: data.phone,
    ...(data.email && { email: data.email }),
    fulfillment: data.fulfillment,
    ...(data.address && { address: data.address }),
    payment: data.payment,
    giftWrap: data.giftWrap,
    itemCount,
    totalRub,
  });

  response.status(201).json(order);
});

export default orders;
