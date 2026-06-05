<?php
require_once 'config.php';
$teacherId = $_GET['teacher_id'] ?? 0;

$stmt = $pdo->prepare("
    SELECT DISTINCT 
        s.group_id, 
        s.discipline_id, 
        g.name as group_name, 
        d.name as discipline_name,
        DATE_ADD(CURDATE(), INTERVAL (s.day_of_week - WEEKDAY(CURDATE()) - 1) DAY) as date
    FROM schedule s
    JOIN `groups` g ON s.group_id = g.id
    JOIN disciplines d ON s.discipline_id = d.id
    WHERE s.teacher_id = ?
    ORDER BY date
");
$stmt->execute([$teacherId]);
$lessons = $stmt->fetchAll(PDO::FETCH_ASSOC);

// Фильтруем только будущие и сегодняшние даты
$result = [];
foreach ($lessons as $lesson) {
    if (strtotime($lesson['date']) >= strtotime(date('Y-m-d'))) {
        $result[] = $lesson;
    }
}
echo json_encode($result);
?>