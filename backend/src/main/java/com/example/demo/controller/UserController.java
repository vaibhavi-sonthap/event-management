package com.example.demo.controller;

import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/register")
    public User register(@RequestBody User user) {
        // Basic unique check
        if (userRepository.findByUsername(user.getUsername()).isPresent()) {
            throw new RuntimeException("Username already exists");
        }
        
        // Ensure email is not null for database constraints
        if (user.getEmail() == null || user.getEmail().isEmpty()) {
            user.setEmail(user.getUsername() + "@example.com");
        }
        
        // Default role to USER
        if (user.getRole() == null || user.getRole().isEmpty()) {
            user.setRole("USER");
        }
        
        try {
            return userRepository.save(user);
        } catch (Exception e) {
            throw new RuntimeException("Registration failed: " + e.getMessage());
        }
    }

    @GetMapping
    public java.util.List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User loginUser) {
        try {
            if (loginUser == null || loginUser.getUsername() == null) {
                System.out.println("Login failed: Malformed or empty request body");
                return ResponseEntity.badRequest().body(java.util.Collections.singletonMap("message", "Invalid request body"));
            }
            
            System.out.println("Login attempt for user: " + loginUser.getUsername());
            
            long userCount = userRepository.count();
            System.out.println("Total users in DB: " + userCount);
            
            Optional<User> found = userRepository.findByUsername(loginUser.getUsername());
            
            if (found.isEmpty()) {
                System.out.println("Login failed: User not found in DB");
                return ResponseEntity.status(401).body(java.util.Collections.singletonMap("message", "Invalid username or password"));
            }
            
            if (!found.get().getPassword().equals(loginUser.getPassword())) {
                System.out.println("Login failed: Password mismatch for user: " + loginUser.getUsername());
                return ResponseEntity.status(401).body(java.util.Collections.singletonMap("message", "Invalid username or password"));
            }
            
            System.out.println("Login successful for user: " + loginUser.getUsername());
            return ResponseEntity.ok(found.get());
        } catch (Exception e) {
            System.err.println("CRITICAL ERROR during login: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(java.util.Collections.singletonMap("error", e.getMessage()));
        }
    }
}
