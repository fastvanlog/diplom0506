<?php
require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

$id = $data['id'] ?? 0;
$full_name = $data['full_name'] ?? '';
$username = $data['username'] ?? '';
$email = $data['email'] ?? null;
$room = $data['room'] ?? null;

if (!empty($data['password'])) {
    $password = md5($data['password']);
    $stmt = $pdo->prepare("UPDATE users SET full_name = ?, username = ?, email = ?, room = ?, password = ? WHERE id = ?");
    $stmt->execute([$full_name, $username, $email, $room, $password, $id]);
} else {
    $stmt = $pdo->prepare("UPDATE users SET full_name = ?, username = ?, email = ?, room = ? WHERE id = ?");
    $stmt->execute([$full_name, $username, $email, $room, $id]);
}

echo json_encode(['success' => true]);
?>