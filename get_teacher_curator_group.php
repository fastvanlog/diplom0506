<?php
require_once 'config.php';
$teacherId = $_GET['teacher_id'] ?? 0;

$stmt = $pdo->prepare("SELECT id, name FROM `groups` WHERE curator_id = ?");
$stmt->execute([$teacherId]);
$group = $stmt->fetch(PDO::FETCH_ASSOC);

if ($group) {
    echo json_encode(['is_curator' => true, 'group_id' => $group['id'], 'group_name' => $group['name']]);
} else {
    echo json_encode(['is_curator' => false]);
}
?>