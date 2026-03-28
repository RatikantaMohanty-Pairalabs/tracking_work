// src/scheduler/orderScheduler.js
import cron from 'node-cron';
import { getPendingOrders, updateOrder, incrementRetry, batchOrdersByCarrier } from '../repository/orderRepository.js';
import { trackDHL, trackFedex, trackBluedart } from '../services/carrierTrackingService.js';


const BATCH_SIZE = 500;
const MAX_RETRIES = 3;

async function processOrder(order, trackFn) {
  try {
    const response = await trackFn(order);
    if (response.status === 'DELIVERED') {
      const updated = await updateOrder(order.id, { is_delivered: true, delivered_at: new Date(), last_checked_at: new Date() });
      console.log(`[DELIVERED] Order ID ${order.id} marked as delivered`, updated);
    } else {
      const updated = await updateOrder(order.id, { last_checked_at: new Date() });
      console.log(`[IN TRANSIT] Order ID ${order.id} checked, not delivered`, updated);
    }
  } catch (e) {
    if ((order.retry_count || 0) < MAX_RETRIES) {
      const retried = await incrementRetry(order.id);
      console.log(`[RETRY] Order ID ${order.id} retry incremented`, retried);
    } else {
      const failed = await updateOrder(order.id, { last_checked_at: new Date() });
      console.log(`[FAILED] Order ID ${order.id} marked as failed after max retries`, failed);
    }
  }
}

async function processBatch() {
  // Get all pending orders (limit BATCH_SIZE)
  const pendingOrders = await getPendingOrders(BATCH_SIZE);
  console.log(`[BATCH] Fetched ${pendingOrders.length} pending orders`);
  // Batch by carrier using the new model function
  const grouped = await batchOrdersByCarrier();
  for (const [carrier, orders] of Object.entries(grouped)) {
    // Only process orders that are pending (in case batchOrdersByCarrier returns all orders)
    const filteredOrders = orders.filter(o => pendingOrders.some(po => po.id === o.id));
    if (filteredOrders.length === 0) continue;
    let trackFn;
    switch (carrier) {
      case 'DHL': trackFn = trackDHL; break;
      case 'FEDEX': trackFn = trackFedex; break;
      case 'BLUEDART': trackFn = trackBluedart; break;
      default: continue;
    }
    console.log(`[BATCH] Processing ${filteredOrders.length} orders for carrier ${carrier}`);
    await Promise.all(filteredOrders.map(order => processOrder(order, trackFn)));
  }
}

// Schedule every 10 minutes
cron.schedule('*/10 * * * *', processBatch);

export default processBatch;
