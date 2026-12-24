-- The palette a signed-in user sees on pages that do not pick one themselves
-- (today: the dashboard). Calculator routes keep theming themselves, so this is
-- a preference rather than an override. Values are DrinkType wire values.
ALTER TABLE user_preferences
    ADD COLUMN theme VARCHAR(32) NOT NULL DEFAULT 'french-press';
