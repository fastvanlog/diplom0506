<?php
require_once 'config.php';
$stmt = $pdo->query("SELECT id, full_name, role FROM users");
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>