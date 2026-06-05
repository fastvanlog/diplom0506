<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);
$stmt = $pdo->prepare("DELETE FROM schedule WHERE group_id = ? AND day_of_week = ? AND lesson_number = ?");
$stmt->execute([$data['group_id'], $data['day_of_week'], $data['lesson_number']]);
echo json_encode(['success' => true]);
?>