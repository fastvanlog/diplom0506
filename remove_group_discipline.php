<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);
$stmt = $pdo->prepare("DELETE FROM group_disciplines WHERE group_id = ? AND discipline_id = ?");
$stmt->execute([$data['group_id'], $data['discipline_id']]);
echo json_encode(['success' => true]);
?>