package com.poultarypoint.api.service;

import com.poultarypoint.api.model.Product;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface ProductService {
    List<Product> getAllProducts();
    Product getProductById(UUID id);
    List<Product> searchProducts(String query);
    List<Product> getProductsByCategory(String category);
    List<String> getCategories();
    Product createProduct(Product product);
    Product updateProduct(UUID id, Product productDetails);
    Product updatePrice(UUID id, BigDecimal newPrice);
    Product updateStock(UUID id, Integer stockQuantity);
    void deleteProduct(UUID id);
}
