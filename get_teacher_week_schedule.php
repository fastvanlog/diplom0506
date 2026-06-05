<?php

require_once 'config.php';

$teacherId = $_GET['teacher_id'];
$date = $_GET['date'];

$dayOfWeek = date('N', strtotime($date));

$result = [];

/**
 * 1. ОБЫЧНЫЕ ПАРЫ
 * Берем только те, которые НЕ заменены другим преподавателем
 */
$stmt = $pdo->prepare("
    SELECT 
        s.*,
        d.name as discipline_name,
        g.name as group_name,
        0 as is_replacement
    FROM schedule s
    JOIN disciplines d ON d.id = s.discipline_id
    JOIN `groups` g ON g.id = s.group_id

    WHERE s.teacher_id = ?
    AND s.day_of_week = ?

    AND NOT EXISTS (
        SELECT 1
        FROM schedule_replacements sr

        WHERE sr.group_id = s.group_id
        AND sr.lesson_number = s.lesson_number
        AND sr.day_of_week = s.day_of_week
        AND sr.replacement_date = ?

        AND sr.teacher_id != s.teacher_id
    )
");

$stmt->execute([$teacherId, $dayOfWeek, $date]);

$regularLessons = $stmt->fetchAll(PDO::FETCH_ASSOC);

$result = array_merge($result, $regularLessons);

/**
 * 2. ЗАМЕНЫ
 */
$stmt = $pdo->prepare("
    SELECT
        sr.*,
        d.name as discipline_name,
        g.name as group_name,
        1 as is_replacement

    FROM schedule_replacements sr
    JOIN disciplines d ON d.id = sr.discipline_id
    JOIN `groups` g ON g.id = sr.group_id

    WHERE sr.teacher_id = ?
    AND sr.replacement_date = ?
");

$stmt->execute([$teacherId, $date]);

$replacementLessons = $stmt->fetchAll(PDO::FETCH_ASSOC);

$result = array_merge($result, $replacementLessons);

echo json_encode($result);