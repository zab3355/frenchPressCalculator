package com.frenchpress.api.preferences;

import com.frenchpress.api.common.WireValueConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class UnitsConverter extends WireValueConverter<Units> {

    public UnitsConverter() {
        super(Units.class, "units");
    }
}
