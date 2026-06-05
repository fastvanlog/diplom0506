<?php
require_once 'config.php';
$groupId = $_GET['group_id'];
$disciplineId = $_GET['discipline_id'];
$stmt = $pdo->prepare("SELECT * FROM homeworks WHERE group_id = ? AND discipline_id = ? ORDER BY deadline DESC");
$stmt->execute([$groupId, $disciplineId]);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>