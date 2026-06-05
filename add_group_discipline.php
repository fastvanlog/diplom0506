<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);
$stmt = $pdo->prepare("INSERT INTO group_disciplines (group_id, discipline_id) VALUES (?, ?)");
$stmt->execute([$data['group_id'], $data['discipline_id']]);
echo json_encode(['success' => true]);
?>