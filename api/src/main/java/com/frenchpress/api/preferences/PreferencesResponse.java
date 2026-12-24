package com.frenchpress.api.preferences;

import com.frenchpress.api.event.DrinkType;

public record PreferencesResponse(DrinkType defaultDrinkType, Units units, DrinkType theme) {

    public static PreferencesResponse from(UserPreferences preferences) {
        return new PreferencesResponse(
            preferences.getDefaultDrinkType(), preferences.getUnits(), preferences.getTheme());
    }
}
