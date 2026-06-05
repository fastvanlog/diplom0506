<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);
$stmt = $pdo->prepare("INSERT INTO teacher_disciplines (teacher_id, discipline_id) VALUES (?, ?)");
$stmt->execute([$data['teacher_id'], $data['discipline_id']]);
echo json_encode(['success' => true]);
?>