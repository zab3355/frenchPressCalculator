-- Repeatable migration: Flyway re-runs it whenever this file's checksum changes,
-- so every statement here has to be safe to apply to an already-seeded database.
INSERT INTO users (oidc_provider, oidc_subject, email, display_name, first_name, last_name, created_at) VALUES
  ('google', 'dev-subject-1', 'ada@example.com', 'Ada Lovelace', 'Ada', 'Lovelace', now() - interval '10 days'),
  ('google', 'dev-subject-2', 'grace@example.com', 'Grace Hopper', 'Grace', 'Hopper', now() - interval '5 days')
ON CONFLICT (oidc_provider, oidc_subject) DO UPDATE SET
  email        = EXCLUDED.email,
  display_name = EXCLUDED.display_name,
  first_name   = EXCLUDED.first_name,
  last_name    = EXCLUDED.last_name;

INSERT INTO drink_events (user_id, drink_type, event_type, created_at)
SELECT u.id, d.drink_type, d.event_type, now() - (d.days_ago || ' days')::interval
FROM users u
JOIN (
  VALUES
    ('french-press', 'VIEW', 9),
    ('french-press', 'CALCULATE', 9),
    ('french-press', 'VIEW', 6),
    ('french-press', 'CALCULATE', 6),
    ('espresso', 'VIEW', 8),
    ('espresso', 'CALCULATE', 8),
    ('espresso', 'VIEW', 3),
    ('matcha', 'VIEW', 4),
    ('matcha', 'CALCULATE', 4),
    ('cocktails', 'VIEW', 2),
    ('cocktails', 'CALCULATE', 2),
    ('cocktails', 'VIEW', 1)
) AS d(drink_type, event_type, days_ago) ON true
WHERE u.oidc_subject = 'dev-subject-1'
  -- Without this guard a re-run would pile a second copy of the history onto the
  -- seeded user, quietly doubling every dashboard count.
  AND NOT EXISTS (SELECT 1 FROM drink_events existing WHERE existing.user_id = u.id);
