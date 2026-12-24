package com.frenchpress.api.event;

import com.frenchpress.api.user.User;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class EventService {

    private final DrinkEventRepository drinkEventRepository;

    public EventService(DrinkEventRepository drinkEventRepository) {
        this.drinkEventRepository = drinkEventRepository;
    }

    @Transactional
    public void recordEvent(User user, DrinkType drinkType, EventType eventType) {
        drinkEventRepository.save(new DrinkEvent(user, drinkType, eventType));
    }

    public List<DrinkEvent> recentEvents(User user) {
        return drinkEventRepository.findTop10ByUserIdOrderByCreatedAtDesc(user.getId());
    }

    public List<DrinkTypeCount> calculateSummary(User user) {
        return drinkEventRepository.countByUserAndEventTypeGroupedByDrinkType(user.getId(), EventType.CALCULATE);
    }
}
