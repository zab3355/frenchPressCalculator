package com.frenchpress.api.event;

public record DrinkTypeCountResponse(DrinkType drinkType, long count) {

    public static DrinkTypeCountResponse from(DrinkTypeCount count) {
        return new DrinkTypeCountResponse(count.getDrinkType(), count.getCount());
    }
}
