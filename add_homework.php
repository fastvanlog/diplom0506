<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);
$stmt = $pdo->prepare("INSERT INTO homeworks (group_id, discipline_id, teacher_id, title, description, deadline) VALUES (?, ?, ?, ?, ?, ?)");
$stmt->execute([$data['group_id'], $data['discipline_id'], $data['teacher_id'], $data['title'], $data['description'], $data['deadline']]);
echo json_encode(['success' => true]);
?>