import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { ordersFile } from '../config.js';

let queue = Promise.resolve();

function enqueue(task) {
  const result = queue.then(task, task);
  queue = result.catch(() => {});
  return result;
}

async function readOrders() {
  try {
    const content = await readFile(ordersFile, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function writeOrders(orders) {
  await mkdir(path.dirname(ordersFile), { recursive: true });
  const tmp = ordersFile + '.tmp';
  await writeFile(tmp, JSON.stringify(orders, null, 2) + '\n', 'utf8');
  await rename(tmp, ordersFile);
}

const toPublic = ({ number, createdAt, itemCount, totalRub }) => ({
  number,
  createdAt,
  itemCount,
  totalRub,
});

export function listOrders(userId) {
  return enqueue(async () => {
    const orders = await readOrders();
    return orders
      .filter((order) => order.userId === userId)
      .sort((a, b) => a.number - b.number)
      .map(toPublic);
  });
}

export function createOrder(userId, order) {
  return enqueue(async () => {
    const orders = await readOrders();
    const number = orders.reduce((max, item) => Math.max(max, item.number), 0) + 1;
    const saved = { number, userId, createdAt: new Date().toISOString(), ...order };
    orders.push(saved);
    await writeOrders(orders);
    return toPublic(saved);
  });
}
