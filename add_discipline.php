<?php
require_once 'config.php';
$data = json_decode(file_get_contents('php://input'), true);
$stmt = $pdo->prepare("INSERT INTO disciplines (name) VALUES (?)");
$stmt->execute([$data['name']]);
echo json_encode(['success' => true]);
?>