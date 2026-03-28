// src/repository/orderRepository.js
import { pool } from '../config/db.js';

export const getPendingOrders = async (limit = 500) => {
  const res = await pool.query(
    'SELECT * FROM application.delivery_table WHERE is_delivered = false ORDER BY id LIMIT $1',
    [limit]
  );
  return res.rows;
};

export const updateOrder = async (id, updates) => {
  const fields = [];
  const values = [];
  let idx = 1;
  for (const [key, value] of Object.entries(updates)) {
    fields.push(`${key} = $${idx}`);
    values.push(value);
    idx++;
  }
  values.push(id);
  const setClause = fields.join(', ');
  const query = `UPDATE application.delivery_table SET ${setClause} WHERE id = $${idx} RETURNING *`;
  const res = await pool.query(query, values);
  return res.rows[0];
};

export const incrementRetry = async (id) => {
  const res = await pool.query(
    'UPDATE application.delivery_table SET retry_count = COALESCE(retry_count, 0) + 1 WHERE id = $1 RETURNING *',
    [id]
  );
  return res.rows[0];
};

export const batchOrdersByCarrier = async () => {
  const res = await pool.query('SELECT * FROM application.delivery_table WHERE is_delivered = false');
  const batches = {};
  for (const order of res.rows) {
    if (!batches[order.courier_name]) {
      batches[order.courier_name] = [];
    }
    batches[order.courier_name].push(order);
  }
  return batches;
};
