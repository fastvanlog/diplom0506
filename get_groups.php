<?php
require_once 'config.php';
$stmt = $pdo->query("SELECT g.*, u.full_name as curator_name FROM `groups` g LEFT JOIN users u ON g.curator_id = u.id");
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>