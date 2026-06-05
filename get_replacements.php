<?php
require_once 'config.php';
header('Content-Type: application/json; charset=utf-8');

$groupId = $_GET['group_id'] ?? 0;
$date = $_GET['date'] ?? date('Y-m-d');

$stmt = $pdo->prepare("
    SELECT sr.*, d.name as discipline_name, u.full_name as teacher_name 
    FROM schedule_replacements sr
    JOIN disciplines d ON sr.discipline_id = d.id
    JOIN users u ON sr.teacher_id = u.id
    WHERE sr.group_id = ? AND sr.replacement_date = ?
");
$stmt->execute([$groupId, $date]);
$replacements = $stmt->fetchAll(PDO::FETCH_ASSOC);

$result = [];
foreach ($replacements as $rep) {
    $key = $rep['day_of_week'] . '_' . $rep['lesson_number'];
    $result[$key] = $rep;
}

echo json_encode($result);
?>