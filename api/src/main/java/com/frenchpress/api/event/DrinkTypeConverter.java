package com.frenchpress.api.event;

import com.frenchpress.api.common.WireValueConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class DrinkTypeConverter extends WireValueConverter<DrinkType> {

    public DrinkTypeConverter() {
        super(DrinkType.class, "drinkType");
    }
}
