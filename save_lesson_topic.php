<?php
require_once 'config.php';
header('Content-Type: application/json; charset=utf-8');

$data = json_decode(file_get_contents('php://input'), true);

$groupId = $data['group_id'] ?? 0;
$disciplineId = $data['discipline_id'] ?? 0;
$date = $data['date'] ?? '';
$topic = $data['topic'] ?? '';

if (!$groupId || !$disciplineId || !$date) {
    echo json_encode(['success' => false, 'error' => 'Недостаточно данных']);
    exit;
}

// Check if exists
$check = $pdo->prepare("
    SELECT id FROM lesson_topics 
    WHERE group_id = ? AND discipline_id = ? AND date = ?
");
$check->execute([$groupId, $disciplineId, $date]);

if ($check->fetch()) {
    $stmt = $pdo->prepare("
        UPDATE lesson_topics SET topic = ? 
        WHERE group_id = ? AND discipline_id = ? AND date = ?
    ");
    $stmt->execute([$topic, $groupId, $disciplineId, $date]);
} else {
    $stmt = $pdo->prepare("
        INSERT INTO lesson_topics (group_id, discipline_id, date, topic) 
        VALUES (?, ?, ?, ?)
    ");
    $stmt->execute([$groupId, $disciplineId, $date, $topic]);
}

echo json_encode(['success' => true]);
?>