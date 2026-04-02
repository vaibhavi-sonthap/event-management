package com.example.demo.controller;

import com.example.demo.model.Event;
import com.example.demo.repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
@SuppressWarnings("null")
public class EventController {

    @Autowired
    private EventRepository eventRepository;

    @GetMapping
    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    @GetMapping("/{id}")
    public Event getEventById(@PathVariable @org.springframework.lang.NonNull Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));
    }

    @Autowired
    private com.example.demo.repository.BookingRepository bookingRepository;

    @GetMapping("/{id}/booked-seats")
    public List<Integer> getBookedSeatsByEventId(@PathVariable @org.springframework.lang.NonNull Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        
        return bookingRepository.findByEvent(event).stream()
                .map(com.example.demo.model.Booking::getSeatNumber)
                .collect(java.util.stream.Collectors.toList());
    }
}
