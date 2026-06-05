<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);
$stmt = $pdo->prepare("UPDATE `groups` SET curator_id = ? WHERE id = ?");
$stmt->execute([$data['curator_id'] ?: null, $data['group_id']]);
echo json_encode(['success' => true]);
?>