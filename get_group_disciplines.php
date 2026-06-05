<?php
require_once 'config.php';
$groupId = $_GET['group_id'] ?? 0;
$stmt = $pdo->prepare("SELECT d.* FROM disciplines d JOIN group_disciplines gd ON d.id = gd.discipline_id WHERE gd.group_id = ?");
$stmt->execute([$groupId]);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>