package com.frenchpress.api.event;

import java.time.OffsetDateTime;

public record RecentEventResponse(DrinkType drinkType, EventType eventType, OffsetDateTime createdAt) {

    public static RecentEventResponse from(DrinkEvent event) {
        return new RecentEventResponse(event.getDrinkType(), event.getEventType(), event.getCreatedAt());
    }
}
