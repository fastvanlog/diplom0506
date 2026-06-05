<?php
require_once 'config.php';

$userId = $_GET['id'] ?? $_SESSION['user_id'] ?? null;

if (!$userId) {
    echo json_encode(['success' => false, 'error' => 'Пользователь не авторизован']);
    exit;
}

$stmt = $pdo->prepare("SELECT id, username, full_name, role, group_id, faculty_id, email, phone, room, can_edit_schedule FROM users WHERE id = ?");
$stmt->execute([$userId]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if ($user) {
    echo json_encode(['success' => true, 'user' => $user]);
} else {
    echo json_encode(['success' => false, 'error' => 'Пользователь не найден']);
}
?>
