<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);
$stmt = $pdo->prepare("UPDATE `groups` SET faculty_id = ? WHERE id = ?");
$stmt->execute([$data['faculty_id'], $data['id']]);
echo json_encode(['success' => true]);
?>