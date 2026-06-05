-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Хост: 127.0.0.1:3306
-- Время создания: Май 24 2026 г., 11:49
-- Версия сервера: 5.7.39-log
-- Версия PHP: 7.2.34

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- База данных: `student_journal`
--

-- --------------------------------------------------------

--
-- Структура таблицы `disciplines`
--

CREATE TABLE `disciplines` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Дамп данных таблицы `disciplines`
--

INSERT INTO `disciplines` (`id`, `name`) VALUES
(1, 'Программирование '),
(2, 'Базы данных и SQL'),
(3, 'Веб-технологии'),
(4, 'Операционные системы'),
(5, 'Тестирование ПО'),
(6, 'Python для анализа данных'),
(7, 'Java Enterprise'),
(8, 'Мобильная разработка (Kotlin)'),
(9, 'DevOps практики'),
(10, 'Искусственный интеллект');

-- --------------------------------------------------------

--
-- Структура таблицы `faculties`
--

CREATE TABLE `faculties` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Дамп данных таблицы `faculties`
--

INSERT INTO `faculties` (`id`, `name`) VALUES
(1, 'Факультет программирования');

-- --------------------------------------------------------

--
-- Структура таблицы `grades`
--

CREATE TABLE `grades` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `discipline_id` int(11) NOT NULL,
  `grade` varchar(5) NOT NULL,
  `date` date NOT NULL,
  `teacher_id` int(11) NOT NULL,
  `comment` text
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Дамп данных таблицы `grades`
--

INSERT INTO `grades` (`id`, `student_id`, `discipline_id`, `grade`, `date`, `teacher_id`, `comment`) VALUES
(1, 12, 5, '', '2026-05-19', 3, ''),
(2, 12, 2, '5', '2026-05-18', 3, ''),
(3, 12, 1, '5', '2026-04-25', 2, ''),
(4, 12, 1, '3', '2026-04-29', 2, ''),
(5, 12, 1, '2', '2026-04-27', 2, ''),
(6, 16, 1, '', '2026-05-05', 2, ''),
(7, 12, 7, '', '2026-04-25', 2, ''),
(8, 12, 7, '', '2026-04-27', 2, ''),
(9, 12, 7, '', '2026-04-29', 2, ''),
(10, 12, 7, '', '2026-05-17', 2, ''),
(11, 12, 7, '', '2026-05-09', 2, ''),
(12, 12, 1, '5', '2026-05-01', 2, ''),
(13, 12, 1, '5', '2026-05-03', 2, ''),
(14, 12, 1, '5', '2026-05-05', 2, ''),
(15, 12, 1, '5', '2026-05-07', 2, ''),
(16, 12, 1, '3', '2026-05-09', 2, ''),
(17, 13, 1, '', '2026-04-25', 2, ''),
(18, 14, 1, '2', '2026-04-25', 2, ''),
(19, 13, 1, '', '2026-04-27', 2, ''),
(20, 13, 1, '', '2026-04-29', 2, ''),
(21, 13, 1, '', '2026-05-05', 2, ''),
(22, 13, 1, '', '2026-05-07', 2, ''),
(23, 12, 1, '5', '2026-05-23', 2, ''),
(24, 12, 1, '3', '2026-05-11', 2, ''),
(25, 12, 1, '3', '2026-05-13', 2, ''),
(26, 12, 1, '4', '2026-05-15', 2, ''),
(27, 12, 1, '', '2026-05-17', 2, ''),
(28, 12, 1, '', '2026-05-19', 2, ''),
(29, 12, 1, '5', '2026-05-21', 2, '');

-- --------------------------------------------------------

--
-- Структура таблицы `groups`
--

CREATE TABLE `groups` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `faculty_id` int(11) DEFAULT NULL,
  `curator_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Дамп данных таблицы `groups`
--

INSERT INTO `groups` (`id`, `name`, `faculty_id`, `curator_id`) VALUES
(1, 'ПРОГ-1', 1, 2),
(2, 'ПРОГ-1', NULL, NULL),
(3, 'ПРОГ-2', NULL, NULL);

-- --------------------------------------------------------

--
-- Структура таблицы `group_disciplines`
--

CREATE TABLE `group_disciplines` (
  `id` int(11) NOT NULL,
  `group_id` int(11) NOT NULL,
  `discipline_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Дамп данных таблицы `group_disciplines`
--

INSERT INTO `group_disciplines` (`id`, `group_id`, `discipline_id`) VALUES
(1, 1, 1),
(2, 1, 2),
(3, 1, 3),
(4, 1, 4),
(5, 1, 5),
(6, 1, 6),
(7, 1, 7),
(8, 1, 8),
(9, 1, 9),
(10, 1, 10),
(11, 3, 1),
(12, 3, 3),
(13, 3, 4),
(14, 3, 5),
(15, 3, 6),
(16, 3, 7),
(17, 3, 8),
(18, 3, 9),
(19, 3, 2),
(20, 3, 10);

-- --------------------------------------------------------

--
-- Структура таблицы `homework`
--

CREATE TABLE `homework` (
  `id` int(11) NOT NULL,
  `group_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `task_text` text
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Дамп данных таблицы `homework`
--

INSERT INTO `homework` (`id`, `group_id`, `date`, `task_text`) VALUES
(1, 1, '2023-09-01', 'Установить OpenServer и PHP 8.1'),
(2, 1, '2023-09-05', 'Изучить основы синтаксиса PHP, переменные'),
(3, 1, '2023-09-01', 'Установить OpenServer и PHP 8.1'),
(4, 1, '2023-09-05', 'Изучить основы синтаксиса PHP, переменные');

-- --------------------------------------------------------

--
-- Структура таблицы `homeworks`
--

CREATE TABLE `homeworks` (
  `id` int(11) NOT NULL,
  `group_id` int(11) NOT NULL,
  `discipline_id` int(11) NOT NULL,
  `teacher_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `deadline` date NOT NULL,
  `homework_date` date NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Дамп данных таблицы `homeworks`
--

INSERT INTO `homeworks` (`id`, `group_id`, `discipline_id`, `teacher_id`, `title`, `description`, `deadline`, `homework_date`, `created_at`) VALUES
(2, 1, 1, 2, 'Повторение', 'Повторить основные термины', '2026-04-25', '2026-04-25', '2026-05-23 12:30:33');

-- --------------------------------------------------------

--
-- Структура таблицы `homework_submissions`
--

CREATE TABLE `homework_submissions` (
  `id` int(11) NOT NULL,
  `homework_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `file_path` varchar(255) DEFAULT NULL,
  `comment` text,
  `submitted_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `grade` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Структура таблицы `lesson_topics`
--

CREATE TABLE `lesson_topics` (
  `id` int(11) NOT NULL,
  `group_id` int(11) NOT NULL,
  `discipline_id` int(11) NOT NULL,
  `date` date NOT NULL,
  `topic` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Дамп данных таблицы `lesson_topics`
--

INSERT INTO `lesson_topics` (`id`, `group_id`, `discipline_id`, `date`, `topic`, `created_at`, `updated_at`) VALUES
(1, 1, 7, '2026-04-25', '', '2026-05-23 07:00:49', '2026-05-23 07:00:49'),
(2, 1, 1, '2026-04-25', 'Python', '2026-05-23 11:50:54', '2026-05-23 12:30:27');

-- --------------------------------------------------------

--
-- Структура таблицы `messages`
--

CREATE TABLE `messages` (
  `id` int(11) NOT NULL,
  `from_user_id` int(11) NOT NULL,
  `to_user_id` int(11) NOT NULL,
  `subject` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Структура таблицы `schedule`
--

CREATE TABLE `schedule` (
  `id` int(11) NOT NULL,
  `group_id` int(11) NOT NULL,
  `discipline_id` int(11) NOT NULL,
  `teacher_id` int(11) NOT NULL,
  `day_of_week` tinyint(1) NOT NULL,
  `lesson_number` tinyint(1) NOT NULL,
  `room` varchar(10) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Дамп данных таблицы `schedule`
--

INSERT INTO `schedule` (`id`, `group_id`, `discipline_id`, `teacher_id`, `day_of_week`, `lesson_number`, `room`) VALUES
(1, 1, 1, 2, 1, 1, '201'),
(2, 1, 2, 3, 1, 2, '202'),
(3, 1, 3, 4, 1, 3, '203'),
(4, 1, 4, 5, 1, 4, '204'),
(6, 1, 6, 4, 2, 2, '206'),
(7, 1, 7, 2, 2, 3, '207'),
(8, 1, 1, 6, 2, 4, '201'),
(9, 1, 8, 8, 3, 1, '208'),
(10, 1, 9, 5, 3, 2, '209'),
(11, 1, 10, 7, 3, 3, '210'),
(12, 1, 2, 7, 3, 4, '202'),
(13, 1, 3, 8, 4, 1, '203'),
(14, 1, 4, 5, 4, 2, '204'),
(15, 1, 5, 9, 4, 3, '205'),
(16, 1, 6, 6, 4, 4, '206'),
(17, 1, 7, 10, 5, 1, '207'),
(18, 1, 8, 11, 5, 2, '208'),
(19, 1, 9, 9, 5, 3, '209'),
(20, 1, 10, 10, 5, 4, '210'),
(21, 1, 1, 11, 6, 1, '201'),
(22, 1, 2, 3, 6, 2, '202'),
(23, 1, 3, 4, 6, 3, '203');

-- --------------------------------------------------------

--
-- Структура таблицы `schedule_replacements`
--

CREATE TABLE `schedule_replacements` (
  `id` int(11) NOT NULL,
  `group_id` int(11) NOT NULL,
  `day_of_week` tinyint(1) NOT NULL,
  `lesson_number` tinyint(1) NOT NULL,
  `replacement_date` date NOT NULL,
  `discipline_id` int(11) NOT NULL,
  `teacher_id` int(11) NOT NULL,
  `room` varchar(10) DEFAULT NULL,
  `reason` text,
  `old_teacher_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Дамп данных таблицы `schedule_replacements`
--

INSERT INTO `schedule_replacements` (`id`, `group_id`, `day_of_week`, `lesson_number`, `replacement_date`, `discipline_id`, `teacher_id`, `room`, `reason`, `old_teacher_id`, `created_at`) VALUES
(3, 1, 2, 3, '2026-05-19', 6, 4, '105', '', 2, '2026-05-21 07:03:55'),
(5, 1, 1, 1, '2026-05-18', 2, 7, '106', '', 2, '2026-05-21 12:54:01');

-- --------------------------------------------------------

--
-- Структура таблицы `students`
--

CREATE TABLE `students` (
  `id` int(11) NOT NULL,
  `group_id` int(11) DEFAULT NULL,
  `full_name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Дамп данных таблицы `students`
--

INSERT INTO `students` (`id`, `group_id`, `full_name`) VALUES
(1, 1, 'Петров Иван Сергеевич'),
(2, 1, 'Сидорова Анна Павловна'),
(3, 1, 'Кузнецов Дмитрий Олегович'),
(4, 2, 'Иванов Алексей Петрович');

-- --------------------------------------------------------

--
-- Структура таблицы `teacher_disciplines`
--

CREATE TABLE `teacher_disciplines` (
  `teacher_id` int(11) NOT NULL,
  `discipline_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Дамп данных таблицы `teacher_disciplines`
--

INSERT INTO `teacher_disciplines` (`teacher_id`, `discipline_id`) VALUES
(2, 1),
(6, 1),
(11, 1),
(3, 2),
(7, 2),
(4, 3),
(8, 3),
(5, 4),
(3, 5),
(9, 5),
(4, 6),
(6, 6),
(2, 7),
(10, 7),
(8, 8),
(11, 8),
(5, 9),
(9, 9),
(7, 10),
(10, 10);

-- --------------------------------------------------------

--
-- Структура таблицы `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `role` enum('admin','teacher','student') NOT NULL,
  `group_id` int(11) DEFAULT NULL,
  `faculty_id` int(11) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `room` varchar(10) DEFAULT NULL,
  `can_edit_schedule` tinyint(1) DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Дамп данных таблицы `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `full_name`, `role`, `group_id`, `faculty_id`, `email`, `phone`, `room`, `can_edit_schedule`) VALUES
(1, 'admin', '202cb962ac59075b964b07152d234b70', 'Администратор', 'admin', NULL, NULL, 'admin@journal.ru', NULL, NULL, 0),
(2, 'ivanov', '202cb962ac59075b964b07152d234b70', 'Иванов Иван Иванович', 'teacher', NULL, NULL, 'ivanov@prog.ru', NULL, '101', 0),
(3, 'petrova', '202cb962ac59075b964b07152d234b70', 'Петрова Мария Петровна', 'teacher', NULL, NULL, 'petrova@prog.ru', NULL, '102', 0),
(4, 'sidorov', '202cb962ac59075b964b07152d234b70', 'Сидоров Алексей Иванович', 'teacher', NULL, NULL, 'sidorov@prog.ru', NULL, '103', 0),
(5, 'smirnova', '202cb962ac59075b964b07152d234b70', 'Смирнова Ольга Владимировна', 'teacher', NULL, NULL, 'smirnova@prog.ru', NULL, '104', 0),
(6, 'kozlov', '202cb962ac59075b964b07152d234b70', 'Козлов Дмитрий Павлович', 'teacher', NULL, NULL, 'kozlov@prog.ru', NULL, '105', 0),
(7, 'morozova', '202cb962ac59075b964b07152d234b70', 'Морозова Екатерина Игоревна', 'teacher', NULL, NULL, 'morozova@prog.ru', NULL, '106', 0),
(8, 'volkov', '202cb962ac59075b964b07152d234b70', 'Волков Андрей Николаевич', 'teacher', NULL, NULL, 'volkov@prog.ru', NULL, '107', 0),
(9, 'fedorova', '202cb962ac59075b964b07152d234b70', 'Федорова Татьяна Викторовна', 'teacher', NULL, NULL, 'fedorova@prog.ru', NULL, '108', 0),
(10, 'mikhailov', '202cb962ac59075b964b07152d234b70', 'Михайлов Сергей Сергеевич', 'teacher', NULL, NULL, 'mikhailov@prog.ru', NULL, '109', 0),
(11, 'nazarova', '202cb962ac59075b964b07152d234b70', 'Назарова Анна Александровна', 'teacher', NULL, NULL, 'nazarova@prog.ru', NULL, '110', 0),
(12, 'student1', '202cb962ac59075b964b07152d234b70', 'Алексеев Алексей Алексеевич', 'student', 1, NULL, 'student1@mail.ru', NULL, NULL, 0),
(13, 'student2', '202cb962ac59075b964b07152d234b70', 'Борисов Борис Борисович', 'student', 1, NULL, 'student2@mail.ru', NULL, NULL, 0),
(14, 'student3', '202cb962ac59075b964b07152d234b70', 'Васильев Василий Васильевич', 'student', 1, NULL, 'student3@mail.ru', NULL, NULL, 0),
(15, 'student4', '202cb962ac59075b964b07152d234b70', 'Григорьев Григорий Григорьевич', 'student', 1, NULL, 'student4@mail.ru', NULL, NULL, 0),
(16, 'student5', '202cb962ac59075b964b07152d234b70', 'Дмитриев Дмитрий Дмитриевич', 'student', 1, NULL, 'student5@mail.ru', NULL, NULL, 0),
(17, 'student6', '202cb962ac59075b964b07152d234b70', 'Егоров Егор Егорович', 'student', 1, NULL, 'student6@mail.ru', NULL, NULL, 0),
(18, 'student7', '202cb962ac59075b964b07152d234b70', 'Жуковский Жан Жанович', 'student', 1, NULL, 'student7@mail.ru', NULL, NULL, 0),
(19, 'student8', '202cb962ac59075b964b07152d234b70', 'Зайцев Захар Захарович', 'student', 1, NULL, 'student8@mail.ru', NULL, NULL, 0),
(20, 'student9', '202cb962ac59075b964b07152d234b70', 'Ильин Илья Ильич', 'student', 1, NULL, 'student9@mail.ru', NULL, NULL, 0),
(21, 'student10', '202cb962ac59075b964b07152d234b70', 'Кузнецов Кирилл Кириллович', 'student', 1, NULL, 'student10@mail.ru', NULL, NULL, 0),
(22, 'student11', '202cb962ac59075b964b07152d234b70', 'Лебедев Лев Леонидович', 'student', 1, NULL, 'student11@mail.ru', NULL, NULL, 0),
(23, 'student12', '202cb962ac59075b964b07152d234b70', 'Михайлов Михаил Михайлович', 'student', 1, NULL, 'student12@mail.ru', NULL, NULL, 0),
(24, 'student13', '202cb962ac59075b964b07152d234b70', 'Николаев Николай Николаевич', 'student', 1, NULL, 'student13@mail.ru', NULL, NULL, 0),
(25, 'student14', '202cb962ac59075b964b07152d234b70', 'Орлов Олег Олегович', 'student', 1, NULL, 'student14@mail.ru', NULL, NULL, 0),
(26, 'student15', '202cb962ac59075b964b07152d234b70', 'Петров Петр Петрович', 'student', 1, NULL, 'student15@mail.ru', NULL, NULL, 0),
(27, 'student16', '202cb962ac59075b964b07152d234b70', 'Романов Роман Романович', 'student', 1, NULL, 'student16@mail.ru', NULL, NULL, 0),
(28, 'student17', '202cb962ac59075b964b07152d234b70', 'Сергеев Сергей Сергеевич', 'student', 1, NULL, 'student17@mail.ru', NULL, NULL, 0),
(29, 'student18', '202cb962ac59075b964b07152d234b70', 'Тимофеев Тимур Тимурович', 'student', 1, NULL, 'student18@mail.ru', NULL, NULL, 0),
(30, 'student19', '202cb962ac59075b964b07152d234b70', 'Устинов Устин Устинович', 'student', 1, NULL, 'student19@mail.ru', NULL, NULL, 0),
(31, 'student20', '202cb962ac59075b964b07152d234b70', 'Федоров Федор Федорович', 'student', 1, NULL, 'student20@mail.ru', NULL, NULL, 0);

--
-- Индексы сохранённых таблиц
--

--
-- Индексы таблицы `disciplines`
--
ALTER TABLE `disciplines`
  ADD PRIMARY KEY (`id`);

--
-- Индексы таблицы `faculties`
--
ALTER TABLE `faculties`
  ADD PRIMARY KEY (`id`);

--
-- Индексы таблицы `grades`
--
ALTER TABLE `grades`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `discipline_id` (`discipline_id`),
  ADD KEY `teacher_id` (`teacher_id`);

--
-- Индексы таблицы `groups`
--
ALTER TABLE `groups`
  ADD PRIMARY KEY (`id`),
  ADD KEY `faculty_id` (`faculty_id`),
  ADD KEY `curator_id` (`curator_id`);

--
-- Индексы таблицы `group_disciplines`
--
ALTER TABLE `group_disciplines`
  ADD PRIMARY KEY (`id`),
  ADD KEY `group_id` (`group_id`),
  ADD KEY `discipline_id` (`discipline_id`);

--
-- Индексы таблицы `homework`
--
ALTER TABLE `homework`
  ADD PRIMARY KEY (`id`),
  ADD KEY `group_id` (`group_id`);

--
-- Индексы таблицы `homeworks`
--
ALTER TABLE `homeworks`
  ADD PRIMARY KEY (`id`);

--
-- Индексы таблицы `homework_submissions`
--
ALTER TABLE `homework_submissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `homework_id` (`homework_id`);

--
-- Индексы таблицы `lesson_topics`
--
ALTER TABLE `lesson_topics`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_topic` (`group_id`,`discipline_id`,`date`),
  ADD KEY `discipline_id` (`discipline_id`);

--
-- Индексы таблицы `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `from_user_id` (`from_user_id`),
  ADD KEY `to_user_id` (`to_user_id`);

--
-- Индексы таблицы `schedule`
--
ALTER TABLE `schedule`
  ADD PRIMARY KEY (`id`),
  ADD KEY `group_id` (`group_id`),
  ADD KEY `discipline_id` (`discipline_id`),
  ADD KEY `teacher_id` (`teacher_id`);

--
-- Индексы таблицы `schedule_replacements`
--
ALTER TABLE `schedule_replacements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `group_id` (`group_id`),
  ADD KEY `discipline_id` (`discipline_id`),
  ADD KEY `teacher_id` (`teacher_id`);

--
-- Индексы таблицы `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`id`),
  ADD KEY `group_id` (`group_id`);

--
-- Индексы таблицы `teacher_disciplines`
--
ALTER TABLE `teacher_disciplines`
  ADD PRIMARY KEY (`teacher_id`,`discipline_id`),
  ADD KEY `discipline_id` (`discipline_id`);

--
-- Индексы таблицы `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT для сохранённых таблиц
--

--
-- AUTO_INCREMENT для таблицы `disciplines`
--
ALTER TABLE `disciplines`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT для таблицы `faculties`
--
ALTER TABLE `faculties`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT для таблицы `grades`
--
ALTER TABLE `grades`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT для таблицы `groups`
--
ALTER TABLE `groups`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT для таблицы `group_disciplines`
--
ALTER TABLE `group_disciplines`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT для таблицы `homework`
--
ALTER TABLE `homework`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT для таблицы `homeworks`
--
ALTER TABLE `homeworks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT для таблицы `homework_submissions`
--
ALTER TABLE `homework_submissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT для таблицы `lesson_topics`
--
ALTER TABLE `lesson_topics`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT для таблицы `messages`
--
ALTER TABLE `messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT для таблицы `schedule`
--
ALTER TABLE `schedule`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT для таблицы `schedule_replacements`
--
ALTER TABLE `schedule_replacements`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT для таблицы `students`
--
ALTER TABLE `students`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT для таблицы `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- Ограничения внешнего ключа сохраненных таблиц
--

--
-- Ограничения внешнего ключа таблицы `grades`
--
ALTER TABLE `grades`
  ADD CONSTRAINT `grades_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `grades_ibfk_2` FOREIGN KEY (`discipline_id`) REFERENCES `disciplines` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `grades_ibfk_3` FOREIGN KEY (`teacher_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Ограничения внешнего ключа таблицы `groups`
--
ALTER TABLE `groups`
  ADD CONSTRAINT `groups_ibfk_1` FOREIGN KEY (`faculty_id`) REFERENCES `faculties` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `groups_ibfk_2` FOREIGN KEY (`curator_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Ограничения внешнего ключа таблицы `group_disciplines`
--
ALTER TABLE `group_disciplines`
  ADD CONSTRAINT `group_disciplines_ibfk_1` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `group_disciplines_ibfk_2` FOREIGN KEY (`discipline_id`) REFERENCES `disciplines` (`id`) ON DELETE CASCADE;

--
-- Ограничения внешнего ключа таблицы `homework`
--
ALTER TABLE `homework`
  ADD CONSTRAINT `homework_ibfk_1` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`);

--
-- Ограничения внешнего ключа таблицы `homework_submissions`
--
ALTER TABLE `homework_submissions`
  ADD CONSTRAINT `homework_submissions_ibfk_1` FOREIGN KEY (`homework_id`) REFERENCES `homeworks` (`id`) ON DELETE CASCADE;

--
-- Ограничения внешнего ключа таблицы `lesson_topics`
--
ALTER TABLE `lesson_topics`
  ADD CONSTRAINT `lesson_topics_ibfk_1` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `lesson_topics_ibfk_2` FOREIGN KEY (`discipline_id`) REFERENCES `disciplines` (`id`) ON DELETE CASCADE;

--
-- Ограничения внешнего ключа таблицы `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `messages_ibfk_1` FOREIGN KEY (`from_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `messages_ibfk_2` FOREIGN KEY (`to_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Ограничения внешнего ключа таблицы `schedule`
--
ALTER TABLE `schedule`
  ADD CONSTRAINT `schedule_ibfk_1` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `schedule_ibfk_2` FOREIGN KEY (`discipline_id`) REFERENCES `disciplines` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `schedule_ibfk_3` FOREIGN KEY (`teacher_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Ограничения внешнего ключа таблицы `schedule_replacements`
--
ALTER TABLE `schedule_replacements`
  ADD CONSTRAINT `schedule_replacements_ibfk_1` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `schedule_replacements_ibfk_2` FOREIGN KEY (`discipline_id`) REFERENCES `disciplines` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `schedule_replacements_ibfk_3` FOREIGN KEY (`teacher_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Ограничения внешнего ключа таблицы `students`
--
ALTER TABLE `students`
  ADD CONSTRAINT `students_ibfk_1` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`);

--
-- Ограничения внешнего ключа таблицы `teacher_disciplines`
--
ALTER TABLE `teacher_disciplines`
  ADD CONSTRAINT `teacher_disciplines_ibfk_1` FOREIGN KEY (`teacher_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `teacher_disciplines_ibfk_2` FOREIGN KEY (`discipline_id`) REFERENCES `disciplines` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
