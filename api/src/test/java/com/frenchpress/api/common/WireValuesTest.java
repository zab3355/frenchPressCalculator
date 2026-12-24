package com.frenchpress.api.common;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.frenchpress.api.event.DrinkType;
import com.frenchpress.api.preferences.Units;
import org.junit.jupiter.api.Test;

class WireValuesTest {

    @Test
    void parsesEachDeclaredWireValue() {
        for (DrinkType drinkType : DrinkType.values()) {
            assertThat(WireValues.parse(DrinkType.class, drinkType.getWireValue(), "drinkType"))
                .isEqualTo(drinkType);
        }
        for (Units units : Units.values()) {
            assertThat(WireValues.parse(Units.class, units.getWireValue(), "units")).isEqualTo(units);
        }
    }

    @Test
    void rejectsTheJavaConstantNameSoTheWireContractStaysTheOnlyAcceptedForm() {
        assertThatThrownBy(() -> WireValues.parse(DrinkType.class, "FRENCH_PRESS", "drinkType"))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessage("Unknown drinkType: FRENCH_PRESS");
    }

    @Test
    void labelsTheOffendingFieldInTheMessage() {
        assertThatThrownBy(() -> WireValues.parse(Units.class, "furlongs", "units"))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessage("Unknown units: furlongs");
    }
}
