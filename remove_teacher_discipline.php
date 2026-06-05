<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);
$stmt = $pdo->prepare("DELETE FROM teacher_disciplines WHERE teacher_id = ? AND discipline_id = ?");
$stmt->execute([$data['teacher_id'], $data['discipline_id']]);
echo json_encode(['success' => true]);
?>