package com.frenchpress.api.common;

import java.util.Arrays;

public final class WireValues {

    private WireValues() {
    }

    /**
     * @throws IllegalArgumentException if no constant declares this wire value —
     *     which Jackson surfaces as a 400, the right answer for a bad request body.
     */
    public static <E extends Enum<E> & WireValue> E parse(Class<E> type, String value, String label) {
        return Arrays.stream(type.getEnumConstants())
            .filter(constant -> constant.getWireValue().equals(value))
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("Unknown " + label + ": " + value));
    }
}
