import { Router } from 'express';
import { unauthorized } from '../errors.js';
import { getGoodsByCollection } from '../services/goods.js';
import { parseCollection } from '../validation.js';

const goods = Router();

goods.get('/goods', async (request, response) => {
  const collection = parseCollection(request.query.collection);
  if (!collection && !request.session) throw unauthorized();
  response.json(await getGoodsByCollection(collection));
});

export default goods;
