<?php
require_once 'config.php';
header('Content-Type: application/json; charset=utf-8');

$data = json_decode(file_get_contents('php://input'), true);

$stmt = $pdo->prepare("DELETE FROM schedule_replacements WHERE group_id = ? AND day_of_week = ? AND lesson_number = ? AND replacement_date = ?");
$stmt->execute([$data['group_id'], $data['day_of_week'], $data['lesson_number'], $data['replacement_date']]);

echo json_encode(['success' => true]);
?>