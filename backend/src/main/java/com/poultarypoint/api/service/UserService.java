package com.poultarypoint.api.service;

import com.poultarypoint.api.model.User;

import java.util.Optional;

public interface UserService {
    User registerUser(String email, String password, String firstName, String lastName, User.Role role);
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
}
