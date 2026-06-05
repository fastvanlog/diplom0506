<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);

// Удаляем старую запись
$stmt = $pdo->prepare("DELETE FROM schedule WHERE group_id = ? AND day_of_week = ? AND lesson_number = ?");
$stmt->execute([$data['group_id'], $data['day_of_week'], $data['lesson_number']]);

// Вставляем новую
$stmt = $pdo->prepare("INSERT INTO schedule (group_id, discipline_id, teacher_id, room, day_of_week, lesson_number) VALUES (?, ?, ?, ?, ?, ?)");
$stmt->execute([$data['group_id'], $data['discipline_id'], $data['teacher_id'], $data['room'], $data['day_of_week'], $data['lesson_number']]);

echo json_encode(['success' => true]);
?>