package com.example.demo.config;

import com.example.demo.model.Event;
import com.example.demo.model.User;
import com.example.demo.repository.EventRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner runner(EventRepository eventRepository, UserRepository userRepository) {
        return args -> {
            // Always ensure admin account exists
            if (userRepository.findByUsername("admin").isEmpty()) {
                System.out.println("Admin user not found. Creating admin account...");
                User adminUser = new User();
                adminUser.setUsername("admin");
                adminUser.setEmail("admin@example.com");
                adminUser.setPassword("admin123");
                adminUser.setRole("ADMIN");
                userRepository.save(adminUser);
                System.out.println("Admin account created: admin / admin123");
            } else {
                // Ensure existing admin has ADMIN role
                User existingAdmin = userRepository.findByUsername("admin").get();
                if (!"ADMIN".equals(existingAdmin.getRole())) {
                    existingAdmin.setRole("ADMIN");
                    userRepository.save(existingAdmin);
                    System.out.println("Updated admin role to ADMIN.");
                }
                System.out.println("Admin account already exists.");
            }

            // Assign default USER role to any users without a role
            userRepository.findAll().forEach(u -> {
                if (u.getRole() == null || u.getRole().isEmpty()) {
                    u.setRole("USER");
                    userRepository.save(u);
                    System.out.println("Assigned USER role to: " + u.getUsername());
                }
            });

            // Create vaibhavi_sonthap if it doesn't exist
            if (userRepository.findByUsername("vaibhavi_sonthap").isEmpty()) {
                User defaultUser = new User();
                defaultUser.setUsername("vaibhavi_sonthap");
                defaultUser.setEmail("vaibhavi@example.com");
                defaultUser.setPassword("password");
                defaultUser.setRole("USER");
                userRepository.save(defaultUser);
                System.out.println("Default user created: vaibhavi_sonthap / password");
            }

            System.out.println("Users in DB: " + userRepository.count());

            if (eventRepository.count() == 0) {
                Event e1 = new Event();
                e1.setTitle("Tech Summit 2026");
                e1.setDescription("Exploring the future of AI and Robotics.");
                e1.setDate("2026-05-15");
                e1.setLocation("Maharashtra");
                e1.setTotalCapacity(100);
                e1.setAvailableSeats(100);
                eventRepository.save(e1);

                Event e2 = new Event();
                e2.setTitle("Music Festival");
                e2.setDescription("Live performances by various artists.");
                e2.setDate("2026-06-20");
                e2.setLocation("Karnataka");
                e2.setTotalCapacity(500);
                e2.setAvailableSeats(500);
                eventRepository.save(e2);

                Event e3 = new Event();
                e3.setTitle("Art Exhibition");
                e3.setDescription("Modern art from around the world.");
                e3.setDate("2026-07-10");
                e3.setLocation("Delhi");
                e3.setTotalCapacity(50);
                e3.setAvailableSeats(50);
                eventRepository.save(e3);

                Event e4 = new Event();
                e4.setTitle("Developer Bootcamp");
                e4.setDescription("A rigorous weekend building full-stack applications.");
                e4.setDate("2026-08-01");
                e4.setLocation("Telangana");
                e4.setTotalCapacity(200);
                e4.setAvailableSeats(200);
                eventRepository.save(e4);

                Event e5 = new Event();
                e5.setTitle("Global Food Expo");
                e5.setDescription("Taste culinary masterpieces from top chefs.");
                e5.setDate("2026-09-12");
                e5.setLocation("Tamil Nadu");
                e5.setTotalCapacity(1000);
                e5.setAvailableSeats(1000);
                eventRepository.save(e5);

                Event e6 = new Event();
                e6.setTitle("Indie Gaming Tournament");
                e6.setDescription("Compete in the latest indie titles for grand prizes.");
                e6.setDate("2026-10-25");
                e6.setLocation("West Bengal");
                e6.setTotalCapacity(150);
                e6.setAvailableSeats(150);
                eventRepository.save(e6);

                Event e7 = new Event();
                e7.setTitle("Startup Pitch Night");
                e7.setDescription("Watch visionaries pitch their next big idea.");
                e7.setDate("2026-11-05");
                e7.setLocation("Gujarat");
                e7.setTotalCapacity(75);
                e7.setAvailableSeats(75);
                eventRepository.save(e7);

                Event e8 = new Event();
                e8.setTitle("Yoga & Wellness Retreat");
                e8.setDescription("A tranquil weekend to reset and recharge.");
                e8.setDate("2026-12-10");
                e8.setLocation("Kerala");
                e8.setTotalCapacity(30);
                e8.setAvailableSeats(30);
                eventRepository.save(e8);
            }
        };
    }
}
