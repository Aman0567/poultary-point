package com.poultarypoint.api.controller;

import com.poultarypoint.api.model.Order;
import com.poultarypoint.api.model.User;
import com.poultarypoint.api.security.UserDetailsImpl;
import com.poultarypoint.api.service.OrderService;
import com.poultarypoint.api.service.UserService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private UserService userService;

    private User getAuthenticatedUser() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return userService.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found."));
    }

    @PostMapping
    public ResponseEntity<?> placeOrder(@Valid @RequestBody OrderRequest orderRequest) {
        try {
            User user = getAuthenticatedUser();
            Order order = orderService.createOrder(
                    user,
                    orderRequest.getItems(),
                    orderRequest.getShippingAddress(),
                    orderRequest.getPhoneNumber()
            );
            return ResponseEntity.ok(order);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    @GetMapping("/my-orders")
    public ResponseEntity<List<Order>> getMyOrders() {
        User user = getAuthenticatedUser();
        return ResponseEntity.ok(orderService.getOrdersByUser(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOrderDetails(@PathVariable UUID id) {
        try {
            User user = getAuthenticatedUser();
            Order order = orderService.getOrderById(id);
            
            // Allow access if user is admin OR if user is the owner of the order
            if (user.getRole() == User.Role.ADMIN || order.getUser().getId().equals(user.getId())) {
                return ResponseEntity.ok(order);
            }
            return ResponseEntity.status(403).body(new ErrorResponse("Access Denied: You do not own this order."));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Request DTOs
    @Getter
    @Setter
    public static class OrderRequest {
        @NotEmpty
        private List<OrderService.OrderItemDto> items;

        @NotBlank
        private String shippingAddress;

        @NotBlank
        private String phoneNumber;
    }

    @Getter
    @Setter
    public static class ErrorResponse {
        private String error;
        public ErrorResponse(String error) {
            this.error = error;
        }
    }
}
