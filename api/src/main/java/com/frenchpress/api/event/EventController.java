package com.frenchpress.api.event;

import com.frenchpress.api.auth.CurrentUser;
import com.frenchpress.api.user.User;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public void recordEvent(@CurrentUser User user, @Valid @RequestBody RecordEventRequest request) {
        eventService.recordEvent(user, request.drinkType(), request.eventType());
    }

    @GetMapping("/recent")
    public List<RecentEventResponse> recent(@CurrentUser User user) {
        return eventService.recentEvents(user).stream()
            .map(RecentEventResponse::from)
            .toList();
    }

    @GetMapping("/summary")
    public List<DrinkTypeCountResponse> summary(@CurrentUser User user) {
        return eventService.calculateSummary(user).stream()
            .map(DrinkTypeCountResponse::from)
            .toList();
    }
}
