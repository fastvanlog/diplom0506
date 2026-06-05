<?php
require_once 'config.php';
header('Content-Type: application/json; charset=utf-8');

$groupId = $_GET['group_id'] ?? 0;
$disciplineId = $_GET['discipline_id'] ?? 0;

if (!$groupId || !$disciplineId) {
    echo json_encode([]);
    exit;
}

$stmt = $pdo->prepare("
    SELECT * FROM lesson_topics 
    WHERE group_id = ? AND discipline_id = ? 
    ORDER BY date DESC
");
$stmt->execute([$groupId, $disciplineId]);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>