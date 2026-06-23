package com.poultarypoint.api.service;

import com.poultarypoint.api.model.Order;
import com.poultarypoint.api.model.OrderItem;
import com.poultarypoint.api.model.Product;
import com.poultarypoint.api.model.User;
import com.poultarypoint.api.repository.OrderRepository;
import com.poultarypoint.api.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class OrderServiceImpl implements OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Override
    @Transactional
    public Order createOrder(User user, List<OrderItemDto> items, String shippingAddress, String phoneNumber) {
        if (items == null || items.isEmpty()) {
            throw new RuntimeException("Cannot place an empty order.");
        }

        Order order = Order.builder()
                .user(user)
                .status(Order.OrderStatus.PENDING)
                .shippingAddress(shippingAddress)
                .phoneNumber(phoneNumber)
                .totalAmount(BigDecimal.ZERO)
                .build();

        BigDecimal total = BigDecimal.ZERO;

        for (OrderItemDto itemDto : items) {
            Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found with id: " + itemDto.getProductId()));

            if (!product.getIsAvailable()) {
                throw new RuntimeException("Product is not currently available: " + product.getName());
            }

            if (product.getStockQuantity() < itemDto.getQuantity()) {
                throw new RuntimeException("Insufficient stock for: " + product.getName() + 
                        ". Available: " + product.getStockQuantity() + ", Requested: " + itemDto.getQuantity());
            }

            // Decrement Stock
            product.setStockQuantity(product.getStockQuantity() - itemDto.getQuantity());
            productRepository.save(product);

            BigDecimal itemTotal = product.getPrice().multiply(BigDecimal.valueOf(itemDto.getQuantity()));
            total = total.add(itemTotal);

            OrderItem orderItem = OrderItem.builder()
                    .product(product)
                    .quantity(itemDto.getQuantity())
                    .priceAtOrder(product.getPrice())
                    .build();

            order.addOrderItem(orderItem);
        }

        order.setTotalAmount(total);
        return orderRepository.save(order);
    }

    @Override
    public List<Order> getOrdersByUser(User user) {
        return orderRepository.findByUserOrderByCreatedAtDesc(user);
    }

    @Override
    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    @Override
    public Order getOrderById(UUID id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
    }

    @Override
    @Transactional
    public Order updateOrderStatus(UUID orderId, Order.OrderStatus status) {
        Order order = getOrderById(orderId);
        
        // If transitioning to cancelled, restore stock
        if (status == Order.OrderStatus.CANCELLED && order.getStatus() != Order.OrderStatus.CANCELLED) {
            for (OrderItem item : order.getOrderItems()) {
                if (item.getProduct() != null) {
                    Product product = item.getProduct();
                    product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
                    productRepository.save(product);
                }
            }
        }
        
        order.setStatus(status);
        return orderRepository.save(order);
    }

    @Override
    public Map<String, Object> getDashboardStats() {
        List<Order> orders = orderRepository.findAll();
        List<Product> products = productRepository.findAll();

        BigDecimal totalSales = orders.stream()
                .filter(o -> o.getStatus() != Order.OrderStatus.CANCELLED)
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long orderCount = orders.size();
        long pendingCount = orders.stream().filter(o -> o.getStatus() == Order.OrderStatus.PENDING).count();
        long activeCount = orders.stream().filter(o -> o.getStatus() == Order.OrderStatus.PREPARING || o.getStatus() == Order.OrderStatus.READY).count();
        
        long lowStockCount = products.stream()
                .filter(p -> p.getStockQuantity() <= 10)
                .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalSales", totalSales);
        stats.put("orderCount", orderCount);
        stats.put("pendingCount", pendingCount);
        stats.put("activeCount", activeCount);
        stats.put("lowStockCount", lowStockCount);
        
        return stats;
    }
}
