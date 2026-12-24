package com.frenchpress.api.auth;

import com.frenchpress.api.user.User;

public record CurrentUserResponse(Long id, String email, String displayName, String firstName, String lastName) {

    public static CurrentUserResponse from(User user) {
        return new CurrentUserResponse(
            user.getId(), user.getEmail(), user.getDisplayName(), user.getFirstName(), user.getLastName());
    }
}
