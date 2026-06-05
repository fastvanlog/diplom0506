<?php
require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

$username = $data['username'] ?? '';
$password = md5($data['password'] ?? '123');
$full_name = $data['full_name'] ?? '';
$role = $data['role'] ?? 'student';
$group_id = $data['group_id'] ?? null;
$email = $data['email'] ?? null;
$room = $data['room'] ?? null;

$stmt = $pdo->prepare("INSERT INTO users (username, password, full_name, role, group_id, email, room) VALUES (?, ?, ?, ?, ?, ?, ?)");
$stmt->execute([$username, $password, $full_name, $role, $group_id, $email, $room]);

echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
?>