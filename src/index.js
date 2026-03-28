import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
const app = express();







import trackingRoute from './routers/trackingRoute.js';
import { connectDB } from './config/db.js';

import { getPendingOrders } from './repository/orderRepository.js';



// Connect to PostgreSQL and start scheduler only after DB is ready
connectDB()
    .then(() => {
        console.log('DB connection established');
        // Start the scheduler after DB is ready
        import('./scheduler/orderScheduler.js').then(() => {
            console.log('Scheduler started and will run every 10 minutes');
        });
    })
    .catch(console.error);


app.use("/api", trackingRoute);


// Endpoint to get all pending orders (for testing/demo)
app.get("/api/orders", async (req, res) => {
    try {
        const orders = await getPendingOrders(1000);
        console.log(`[API] Fetched ${orders.length} pending orders`);
        res.json(orders);
    } catch (err) {
        console.error('[API] Error fetching orders', err);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});



app.listen(8000,()=>{
    console.log("server is running on 8000");
})