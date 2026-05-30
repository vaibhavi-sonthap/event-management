package com.example.demo.service;

import com.example.demo.model.Booking;
import com.example.demo.model.Event;
import com.example.demo.model.User;
import com.example.demo.repository.BookingRepository;
import com.example.demo.repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private QRCodeService qrCodeService;

    @Transactional(rollbackFor = Exception.class)
    public List<Booking> createBookings(User user, Event event, List<Integer> requestedSeatNumbers) throws Exception {
        if (requestedSeatNumbers == null || requestedSeatNumbers.isEmpty()) {
            throw new RuntimeException("No seats selected for booking.");
        }

        // Check for duplicate seat numbers in the request
        long uniqueCount = requestedSeatNumbers.stream().distinct().count();
        if (uniqueCount < requestedSeatNumbers.size()) {
            throw new RuntimeException("Duplicate seat numbers found in the booking request.");
        }

        Event managedEvent = eventRepository.findById(event.getId())
                .orElseThrow(() -> new RuntimeException("Event not found"));

        if (managedEvent.getAvailableSeats() < requestedSeatNumbers.size()) {
            throw new RuntimeException("Not enough seats available for this event.");
        }

        // Validate seat numbers boundary
        for (Integer seat : requestedSeatNumbers) {
            if (seat < 1 || seat > managedEvent.getTotalCapacity()) {
                throw new RuntimeException("Invalid seat number selected: " + seat);
            }
        }

        // Check if any requested seat is already taken
        List<Integer> existingBookedSeats = bookingRepository.findByEvent(managedEvent).stream()
                .map(Booking::getSeatNumber)
                .collect(Collectors.toList());

        for (Integer seat : requestedSeatNumbers) {
            if (existingBookedSeats.contains(seat)) {
                throw new RuntimeException("Selected seat #" + seat + " is already booked.");
            }
        }

        List<Booking> createdBookings = new ArrayList<>();

        for (Integer seat : requestedSeatNumbers) {
            Booking booking = new Booking();
            booking.setUser(user);
            booking.setEvent(managedEvent);
            booking.setSeatNumber(seat);
            booking.setBookingTime(LocalDateTime.now());

            String qrContentInitial = String.format("Event: %s | Seat: %d | User: %s", managedEvent.getTitle(), seat, user.getUsername());
            String qrCodeBase64 = qrCodeService.generateQRCodeBase64(qrContentInitial, 300, 300);
            booking.setQrCodeBase64(qrCodeBase64);

            createdBookings.add(booking);
        }

        // Update available seats
        managedEvent.setAvailableSeats(managedEvent.getAvailableSeats() - requestedSeatNumbers.size());
        eventRepository.save(managedEvent);

        return bookingRepository.saveAll(createdBookings);
    }
}
