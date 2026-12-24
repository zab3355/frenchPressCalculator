package com.frenchpress.api.event;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import com.frenchpress.api.common.WireValue;
import com.frenchpress.api.common.WireValues;

public enum DrinkType implements WireValue {
    FRENCH_PRESS("french-press"),
    ESPRESSO("espresso"),
    MATCHA("matcha"),
    COCKTAILS("cocktails");

    private final String wireValue;

    DrinkType(String wireValue) {
        this.wireValue = wireValue;
    }

    @Override
    @JsonValue
    public String getWireValue() {
        return wireValue;
    }

    @JsonCreator
    public static DrinkType fromWireValue(String value) {
        return WireValues.parse(DrinkType.class, value, "drinkType");
    }
}
