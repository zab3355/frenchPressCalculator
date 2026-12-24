package com.frenchpress.api.config;

import com.frenchpress.api.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.TestPropertySource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Uses its own database: the dev seed migration must not reach the container
 * shared by the other integration tests, which run without the dev profile.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
@ActiveProfiles({"test", "dev"})
@TestPropertySource(properties = {
    "spring.security.oauth2.client.registration.google.client-id=dummy",
    "spring.security.oauth2.client.registration.google.client-secret=dummy"
})
class FlywayDevSeedConfigTest {

    @Container
    private static final PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:16-alpine");

    @DynamicPropertySource
    static void postgresProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }

    @Autowired
    private UserRepository userRepository;

    @Test
    void seedsDevUsersWhenDevProfileActive() {
        var seeded = userRepository.findByOidcProviderAndOidcSubject("google", "dev-subject-1");

        assertThat(seeded).isPresent();
        assertThat(seeded.get().getEmail()).isEqualTo("ada@example.com");
    }

    @Test
    void seedsNamePartsSoTheGreetingIsExercisedInDev() {
        var seeded = userRepository.findByOidcProviderAndOidcSubject("google", "dev-subject-1");

        assertThat(seeded).isPresent();
        assertThat(seeded.get().getFirstName()).isEqualTo("Ada");
        assertThat(seeded.get().getLastName()).isEqualTo("Lovelace");
    }
}
