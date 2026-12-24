package com.frenchpress.api.common;

import jakarta.persistence.AttributeConverter;

public abstract class WireValueConverter<E extends Enum<E> & WireValue>
        implements AttributeConverter<E, String> {

    private final Class<E> type;
    private final String label;

    protected WireValueConverter(Class<E> type, String label) {
        this.type = type;
        this.label = label;
    }

    @Override
    public String convertToDatabaseColumn(E attribute) {
        return attribute == null ? null : attribute.getWireValue();
    }

    @Override
    public E convertToEntityAttribute(String dbData) {
        return dbData == null ? null : WireValues.parse(type, dbData, label);
    }
}
