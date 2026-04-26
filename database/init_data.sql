USE civic_issue_system;

INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@civicissues.local', '$2y$10$XXXXXXXXXXXXXXXXXXXXXXXXXXXXX', 'ADMIN');

-- Replace the placeholder password hash above after generating with BCrypt if you need a seeded admin account.
