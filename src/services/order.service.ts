import { OrderRepository, Order, OrderItem } from '@/repositories/order.repository';
import { InventoryRepository } from '@/repositories/inventory.repository';
import { AuditService } from './audit.service';

export const OrderService = {
  async placeOrder(userId: number, orderData: Partial<Order>, items: Partial<OrderItem>[]) {
    // 1. Create order
    const branchId = orderData.branch_id || (orderData.order_type === 'online' ? 1 : null);
    const orderId = await OrderRepository.createOrder({ 
      ...orderData, 
      user_id: userId,
      branch_id: branchId || 1 // Fallback to main branch for all others
    });
    
    // 2. Add items
    await OrderRepository.addOrderItems(orderId, items);
    
    // 3. Update inventory (only if branch is assigned and status is delivered)
    if (orderData.status === 'delivered' && orderData.branch_id) {
       for (const item of items) {
         if (item.medicine_id && item.quantity) {
            await InventoryRepository.updateStock(
              item.medicine_id, 
              orderData.branch_id, 
              -item.quantity
            );
         }
       }
    }

    await AuditService.log(userId, 'PLACE_ORDER', 'order', orderId);
    return orderId;
  },

  async getBranchOrders(branchId: number) {
    return await OrderRepository.findByBranch(branchId);
  },

  async approveOrder(userId: number, orderId: number) {
    await OrderRepository.updateStatus(orderId, 'approved');
    await AuditService.log(userId, 'APPROVE_ORDER', 'order', orderId);
  }
};
