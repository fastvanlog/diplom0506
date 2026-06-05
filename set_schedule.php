<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);
$groupId = $data['group_id'];
// Удаляем старое расписание
$stmt = $pdo->prepare("DELETE FROM schedule WHERE group_id = ?");
$stmt->execute([$groupId]);
// Вставляем новое
foreach ($data['schedule'] as $item) {
    if ($item['discipline_id'] && $item['teacher_id']) {
        $stmt = $pdo->prepare("INSERT INTO schedule (group_id, discipline_id, teacher_id, day_of_week, lesson_number, room) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$groupId, $item['discipline_id'], $item['teacher_id'], $item['day_of_week'], $item['lesson_number'], $item['room']]);
    }
}
echo json_encode(['success' => true]);
?>