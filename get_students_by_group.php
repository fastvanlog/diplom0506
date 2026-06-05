<?php
require_once 'config.php';
$groupId = $_GET['group_id'] ?? 0;
$stmt = $pdo->prepare("SELECT * FROM users WHERE role = 'student' AND group_id = ? ORDER BY full_name");
$stmt->execute([$groupId]);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>