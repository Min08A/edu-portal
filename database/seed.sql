-- Добавление тестовых групп
INSERT INTO groups (name, year) VALUES
('10-А', 2024),
('10-Б', 2024),
('11-А', 2024),
('11-Б', 2024);

-- Добавление тестового администратора (пароль: admin123)
-- ПРИМЕЧАНИЕ: пароль будет захеширован, здесь placeholder
INSERT INTO users (email, password_hash, full_name, role) VALUES
('admin@eduportal.kz', '$2b$10$your_hashed_password_here', 'Администратор Системы', 'admin');

-- Добавление тестовых учителей
INSERT INTO users (email, password_hash, full_name, role) VALUES
('teacher.math@eduportal.kz', '$2b$10$your_hashed_password_here', 'Иванов Иван Петрович', 'teacher'),
('teacher.russian@eduportal.kz', '$2b$10$your_hashed_password_here', 'Петрова Мария Сергеевна', 'teacher');

-- Добавление предметов
INSERT INTO subjects (name, teacher_id) VALUES
('Математика', 2),
('Русский язык', 3),
('Физика', 2),
('Литература', 3);

-- Добавление тестовых учеников
INSERT INTO users (email, password_hash, full_name, role, group_id) VALUES
('student1@eduportal.kz', '$2b$10$your_hashed_password_here', 'Сидоров Алексей', 'student', 1),
('student2@eduportal.kz', '$2b$10$your_hashed_password_here', 'Козлова Анна', 'student', 1);

-- Добавление новостей
INSERT INTO news (title, content, author_id, is_published) VALUES
('Добро пожаловать в новый учебный год!', 'Администрация школы поздравляет всех с началом учебного года. Желаем успехов в учебе!', 1, TRUE),
('Расписание на 1 сентября', 'Торжественная линейка состоится в 9:00. После линейки - классные часы.', 1, TRUE);

-- Добавление оценок
INSERT INTO grades (student_id, subject_id, value, date) VALUES
(4, 1, 5, '2024-09-01'),
(4, 2, 4, '2024-09-01'),
(5, 1, 4, '2024-09-01'),
(5, 2, 5, '2024-09-01');