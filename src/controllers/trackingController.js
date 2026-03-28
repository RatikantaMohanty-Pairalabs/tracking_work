import processBatch from '../scheduler/orderScheduler.js';

// Controller to manually trigger the order tracking batch process
export const trackingController = async (req, res) => {
    try {
        await processBatch();
        console.log('[API] Manual batch process triggered');
        res.status(200).json({ message: 'Order tracking batch processed successfully.' });
    } catch (error) {
        console.error('[API] Manual batch process failed', error);
        res.status(500).json({ error: 'Failed to process order tracking batch', details: error.message });
    }
};


