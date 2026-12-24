package com.frenchpress.api.preferences;

import com.frenchpress.api.event.DrinkType;
import com.frenchpress.api.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class PreferencesService {

    private static final DrinkType DEFAULT_DRINK_TYPE = DrinkType.FRENCH_PRESS;
    private static final Units DEFAULT_UNITS = Units.METRIC;
    private static final DrinkType DEFAULT_THEME = DrinkType.FRENCH_PRESS;

    private final UserPreferencesRepository userPreferencesRepository;

    public PreferencesService(UserPreferencesRepository userPreferencesRepository) {
        this.userPreferencesRepository = userPreferencesRepository;
    }

    /** Falls back to the defaults for a user who has never saved preferences. */
    public PreferencesResponse get(User user) {
        return userPreferencesRepository.findByUserId(user.getId())
            .map(PreferencesResponse::from)
            .orElseGet(() -> new PreferencesResponse(DEFAULT_DRINK_TYPE, DEFAULT_UNITS, DEFAULT_THEME));
    }

    @Transactional
    public PreferencesResponse update(User user, UpdatePreferencesRequest request) {
        UserPreferences preferences = userPreferencesRepository.findByUserId(user.getId())
            .orElseGet(() -> new UserPreferences(user, DEFAULT_DRINK_TYPE, DEFAULT_UNITS, DEFAULT_THEME));

        if (request.defaultDrinkType() != null) {
            preferences.setDefaultDrinkType(request.defaultDrinkType());
        }
        if (request.units() != null) {
            preferences.setUnits(request.units());
        }
        if (request.theme() != null) {
            preferences.setTheme(request.theme());
        }

        return PreferencesResponse.from(userPreferencesRepository.save(preferences));
    }
}
