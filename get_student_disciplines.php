<?php
require_once 'config.php';
header('Content-Type: application/json; charset=utf-8');

$studentId = $_GET['student_id'] ?? 0;

if (!$studentId) {
    echo json_encode([]);
    exit;
}

// Получаем группу студента
$stmt = $pdo->prepare("SELECT group_id FROM users WHERE id = ?");
$stmt->execute([$studentId]);
$student = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$student || !$student['group_id']) {
    echo json_encode([]);
    exit;
}

$groupId = $student['group_id'];

// Получаем дисциплины группы
$stmt = $pdo->prepare("
    SELECT d.* FROM disciplines d
    JOIN group_disciplines gd ON d.id = gd.discipline_id
    WHERE gd.group_id = ?
");
$stmt->execute([$groupId]);
$disciplines = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode($disciplines);
?>