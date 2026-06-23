package com.poultarypoint.api.service;

import com.poultarypoint.api.model.Order;
import com.poultarypoint.api.model.User;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public interface OrderService {
    Order createOrder(User user, List<OrderItemDto> items, String shippingAddress, String phoneNumber);
    List<Order> getOrdersByUser(User user);
    List<Order> getAllOrders();
    Order getOrderById(UUID id);
    Order updateOrderStatus(UUID orderId, Order.OrderStatus status);
    Map<String, Object> getDashboardStats();

    // Inner DTO for placing orders
    class OrderItemDto {
        private UUID productId;
        private Integer quantity;

        public OrderItemDto() {}

        public OrderItemDto(UUID productId, Integer quantity) {
            this.productId = productId;
            this.quantity = quantity;
        }

        public UUID getProductId() { return productId; }
        public void setProductId(UUID productId) { this.productId = productId; }
        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
    }
}
