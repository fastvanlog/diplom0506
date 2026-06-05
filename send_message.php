<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);
$stmt = $pdo->prepare("INSERT INTO messages (from_user_id, to_user_id, subject, message) VALUES (?, ?, ?, ?)");
$stmt->execute([$data['from_user_id'], $data['to_user_id'], $data['subject'], $data['message']]);
echo json_encode(['success' => true]);
?>