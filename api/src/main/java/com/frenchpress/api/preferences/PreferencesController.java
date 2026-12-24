package com.frenchpress.api.preferences;

import com.frenchpress.api.auth.CurrentUser;
import com.frenchpress.api.user.User;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/preferences")
public class PreferencesController {

    private final PreferencesService preferencesService;

    public PreferencesController(PreferencesService preferencesService) {
        this.preferencesService = preferencesService;
    }

    @GetMapping
    public PreferencesResponse get(@CurrentUser User user) {
        return preferencesService.get(user);
    }

    @PatchMapping
    public PreferencesResponse update(@CurrentUser User user,
                                      @Valid @RequestBody UpdatePreferencesRequest request) {
        return preferencesService.update(user, request);
    }
}
