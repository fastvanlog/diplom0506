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
    SELECT * FROM homeworks 
    WHERE group_id = ? AND discipline_id = ?
    ORDER BY homework_date DESC
");
$stmt->execute([$groupId, $disciplineId]);
$homeworks = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode($homeworks);
?>