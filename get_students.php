<?php
require_once 'config.php';
$role = $_GET['role'] ?? '';
$groupId = $_GET['group_id'] ?? '';
$sql = "SELECT u.*, g.name as group_name FROM users u LEFT JOIN `groups` g ON u.group_id = g.id WHERE 1=1";
if ($role) $sql .= " AND u.role = '$role'";
if ($groupId) $sql .= " AND u.group_id = $groupId";
$stmt = $pdo->query($sql);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>