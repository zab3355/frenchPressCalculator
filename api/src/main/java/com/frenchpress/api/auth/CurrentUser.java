package com.frenchpress.api.auth;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Injects the local {@link com.frenchpress.api.user.User} row for the
 * authenticated principal, so controllers do not each repeat the lookup.
 *
 * <p>On endpoints behind {@code authenticated()} the argument is never null. On
 * anonymously-permitted endpoints it is null for a visitor, so those handlers
 * must check.
 */
@Documented
@Target(ElementType.PARAMETER)
@Retention(RetentionPolicy.RUNTIME)
public @interface CurrentUser {
}
