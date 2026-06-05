<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);
// Проверяем, есть ли уже оценка
$check = $pdo->prepare("SELECT id FROM grades WHERE student_id = ? AND discipline_id = ? AND date = ?");
$check->execute([$data['student_id'], $data['discipline_id'], $data['date']]);
if ($check->fetch()) {
    $stmt = $pdo->prepare("UPDATE grades SET grade = ?, comment = ?, teacher_id = ? WHERE student_id = ? AND discipline_id = ? AND date = ?");
    $stmt->execute([$data['grade'], $data['comment'], $data['teacher_id'], $data['student_id'], $data['discipline_id'], $data['date']]);
} else {
    $stmt = $pdo->prepare("INSERT INTO grades (student_id, discipline_id, grade, date, teacher_id, comment) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([$data['student_id'], $data['discipline_id'], $data['grade'], $data['date'], $data['teacher_id'], $data['comment']]);
}
echo json_encode(['success' => true]);
?>