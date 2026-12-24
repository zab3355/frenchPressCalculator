package com.frenchpress.api.preferences;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import com.frenchpress.api.common.WireValue;
import com.frenchpress.api.common.WireValues;

public enum Units implements WireValue {
    METRIC("metric"),
    IMPERIAL("imperial");

    private final String wireValue;

    Units(String wireValue) {
        this.wireValue = wireValue;
    }

    @Override
    @JsonValue
    public String getWireValue() {
        return wireValue;
    }

    @JsonCreator
    public static Units fromWireValue(String value) {
        return WireValues.parse(Units.class, value, "units");
    }
}
