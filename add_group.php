<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);
$stmt = $pdo->prepare("INSERT INTO `groups` (name, faculty_id, curator_id) VALUES (?, ?, ?)");
$stmt->execute([$data['name'], $data['faculty_id'], $data['curator_id'] ?: null]);
echo json_encode(['success' => true]);
?>