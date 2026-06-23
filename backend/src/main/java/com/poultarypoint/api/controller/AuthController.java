package com.poultarypoint.api.controller;

import com.poultarypoint.api.model.User;
import com.poultarypoint.api.security.JwtUtils;
import com.poultarypoint.api.security.UserDetailsImpl;
import com.poultarypoint.api.service.UserService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtils jwtUtils;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);
        
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        String role = userDetails.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");

        return ResponseEntity.ok(new JwtResponse(
                jwt,
                userDetails.getId(),
                userDetails.getUsername(),
                role
        ));
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
        if (userService.existsByEmail(signUpRequest.getEmail())) {
            return ResponseEntity
                    .badRequest()
                    .body(new MessageResponse("Error: Email is already in use!"));
        }

        User.Role role = User.Role.CUSTOMER;
        if ("admin_secret_code_123".equals(signUpRequest.getAdminCode())) {
            role = User.Role.ADMIN;
        }

        userService.registerUser(
                signUpRequest.getEmail(),
                signUpRequest.getPassword(),
                signUpRequest.getFirstName(),
                signUpRequest.getLastName(),
                role
        );

        return ResponseEntity.ok(new MessageResponse("User registered successfully!"));
    }

    // Request & Response DTOs
    @Getter
    @Setter
    public static class LoginRequest {
        @NotBlank
        @Email
        private String email;

        @NotBlank
        private String password;
    }

    @Getter
    @Setter
    public static class SignupRequest {
        @NotBlank
        @Email
        private String email;

        @NotBlank
        private String password;

        private String firstName;
        private String lastName;
        private String adminCode; // Quick check to register as admin if code matches
    }

    @Getter
    @Setter
    public static class JwtResponse {
        private String token;
        private String type = "Bearer";
        private String id;
        private String email;
        private String role;

        public JwtResponse(String accessToken, java.util.UUID id, String email, String role) {
            this.token = accessToken;
            this.id = id.toString();
            this.email = email;
            this.role = role;
        }
    }

    @Getter
    @Setter
    public static class MessageResponse {
        private String message;

        public MessageResponse(String message) {
            this.message = message;
        }
    }
}
