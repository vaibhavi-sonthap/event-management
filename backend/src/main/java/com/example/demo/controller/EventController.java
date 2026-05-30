package com.example.demo.controller;

import com.example.demo.model.Event;
import com.example.demo.repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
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

    @PostMapping
    public Event createEvent(@RequestBody Event event) {
        if (event.getAvailableSeats() == null) {
            event.setAvailableSeats(event.getTotalCapacity());
        }
        return eventRepository.save(event);
    }

    @PutMapping("/{id}")
    public Event updateEvent(@PathVariable @org.springframework.lang.NonNull Long id, @RequestBody Event eventDetails) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        
        event.setTitle(eventDetails.getTitle());
        event.setDescription(eventDetails.getDescription());
        event.setDate(eventDetails.getDate());
        event.setLocation(eventDetails.getLocation());
        
        // If total capacity changed, adjust available seats accordingly
        if (!event.getTotalCapacity().equals(eventDetails.getTotalCapacity())) {
            int bookedSeats = event.getTotalCapacity() - event.getAvailableSeats();
            event.setTotalCapacity(eventDetails.getTotalCapacity());
            event.setAvailableSeats(eventDetails.getTotalCapacity() - bookedSeats);
        }
        
        return eventRepository.save(event);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteEvent(@PathVariable @org.springframework.lang.NonNull Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        
        // Delete all bookings associated with this event first to prevent foreign key errors
        com.example.demo.repository.BookingRepository bookingRepository = this.bookingRepository;
        List<com.example.demo.model.Booking> bookings = bookingRepository.findByEvent(event);
        bookingRepository.deleteAll(bookings);
        
        eventRepository.delete(event);
        return ResponseEntity.ok(java.util.Collections.singletonMap("message", "Event deleted successfully"));
    }
}
