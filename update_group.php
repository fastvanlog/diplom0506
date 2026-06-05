<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);
$stmt = $pdo->prepare("UPDATE `groups` SET name = ? WHERE id = ?");
$stmt->execute([$data['name'], $data['id']]);
echo json_encode(['success' => true]);
?>