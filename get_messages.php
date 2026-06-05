<?php
require_once 'config.php';
$userId = $_GET['user_id'];
$stmt = $pdo->prepare("SELECT m.*, u.full_name as from_user_name FROM messages m JOIN users u ON m.from_user_id = u.id WHERE m.to_user_id = ? ORDER BY created_at DESC");
$stmt->execute([$userId]);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>