const { OrderRepository } = require('./src/repositories/order.repository');
const { execute } = require('./src/lib/db');

async function test() {
    try {
        console.log("Placing a test order without branch_id...");
        const orderId = await OrderRepository.createOrder({
            user_id: 1, // Assuming user 1 exists
            order_type: 'online',
            total_amount: 100.00,
            status: 'pending'
        });
        
        console.log(`Order created with ID: ${orderId}`);
        
        // Wait a bit for the async operation if any (though execute is awaited)
        const [order] = await execute("SELECT branch_id FROM orders WHERE id = ?", [orderId]);
        console.log(`Branch ID assigned: ${order.branch_id}`);
        
        if (order.branch_id === 1) {
            console.log("SUCCESS: Order correctly pointed to Main Branch (ID 1).");
        } else {
            console.log("FAILURE: Order NOT pointed to Main Branch.");
        }
        
        // Cleanup
        // await execute("DELETE FROM orders WHERE id = ?", [orderId]);
    } catch (err) {
        console.error("Test failed:", err);
    } finally {
        process.exit();
    }
}

test();
