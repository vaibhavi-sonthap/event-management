package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = {"com.example.demo", "com.example.eventmanagementsystem1"})
public class Eventmanagementsystem1Application {


	public static void main(String[] args) {
		SpringApplication.run(Eventmanagementsystem1Application.class, args);
	}

}
