package com.frenchpress.api.config;

import com.frenchpress.api.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;

import static org.assertj.core.api.Assertions.assertThat;

class OAuth2RedirectUriTest extends AbstractIntegrationTest {

    @Autowired
    private ClientRegistrationRepository clientRegistrationRepository;

    @Test
    void googleRedirectUriIsFixedRatherThanDerivedFromTheRequest() {
        var redirectUri = clientRegistrationRepository.findByRegistrationId("google").getRedirectUri();

        assertThat(redirectUri)
            .doesNotContain("{baseUrl}")
            .doesNotContain("{registrationId}")
            .isEqualTo("http://localhost/login/oauth2/code/google");
    }
}
