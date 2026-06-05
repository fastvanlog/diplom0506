<?php
date_default_timezone_set('Europe/Moscow');

require_once 'config.php';
header('Content-Type: application/json; charset=utf-8');

$teacherId = $_GET['teacher_id'] ?? 0;
$dayOfWeek = $_GET['day_of_week'] ?? date('N');
$date = $_GET['date'] ?? date('Y-m-d');

$result = [];

// ОБЫЧНЫЕ ПАРЫ
$stmt = $pdo->prepare("
SELECT s.*, d.name as discipline_name, g.name as group_name
FROM schedule s
JOIN disciplines d ON s.discipline_id = d.id
JOIN `groups` g ON s.group_id = g.id
WHERE s.teacher_id = ?
AND s.day_of_week = ?
");
$stmt->execute([$teacherId, $dayOfWeek]);

$schedule = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($schedule as $item) {

    // Проверяем есть ли замена
    $check = $pdo->prepare("
        SELECT teacher_id
        FROM schedule_replacements
        WHERE group_id = ?
        AND day_of_week = ?
        AND lesson_number = ?
        AND replacement_date = ?
    ");

    $check->execute([
        $item['group_id'],
        $item['day_of_week'],
        $item['lesson_number'],
        $date
    ]);

    $replacement = $check->fetch(PDO::FETCH_ASSOC);

    // Если замена есть и ведет другой преподаватель -> скрываем
    if ($replacement && $replacement['teacher_id'] != $teacherId) {
        continue;
    }

    $result[] = $item;
}

// ДОБАВЛЯЕМ ЗАМЕНЫ ЭТОГО ПРЕПОДА
$stmt = $pdo->prepare("
SELECT sr.*, d.name as discipline_name, g.name as group_name
FROM schedule_replacements sr
JOIN disciplines d ON sr.discipline_id = d.id
JOIN `groups` g ON sr.group_id = g.id
WHERE sr.teacher_id = ?
AND sr.day_of_week = ?
AND sr.replacement_date = ?
");

$stmt->execute([$teacherId, $dayOfWeek, $date]);

$replacements = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($replacements as $rep) {
    $rep['is_replacement'] = true;
    $result[] = $rep;
}

echo json_encode($result);
?>