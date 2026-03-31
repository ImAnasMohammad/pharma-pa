import { OrderRepository } from './src/repositories/order.repository';
import { execute } from './src/lib/db';

async function test() {
    try {
        console.log("Placing a test order without branch_id...");
        const orderId = await OrderRepository.createOrder({
            user_id: 1,
            order_type: 'online',
            total_amount: 100.00,
            status: 'pending'
        });
        
        console.log(`Order created with ID: ${orderId}`);
        
        const rows = await execute("SELECT branch_id FROM orders WHERE id = ?", [orderId]) as any[];
        const order = rows[0];
        console.log(`Branch ID assigned: ${order.branch_id}`);
        
        if (order.branch_id === 1) {
            console.log("SUCCESS: Order correctly pointed to Main Branch (ID 1).");
        } else {
            console.log("FAILURE: Order NOT pointed to Main Branch.");
        }
        
    } catch (err) {
        console.error("Test failed:", err);
    } finally {
        process.exit();
    }
}

test();
