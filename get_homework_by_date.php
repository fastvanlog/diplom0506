<?php
require_once 'config.php';
header('Content-Type: application/json; charset=utf-8');

$groupId = $_GET['group_id'] ?? 0;
$disciplineId = $_GET['discipline_id'] ?? 0;
$date = $_GET['date'] ?? date('Y-m-d');

$stmt = $pdo->prepare("SELECT *, homework_date as date FROM homeworks WHERE group_id = ? AND discipline_id = ? AND homework_date = ?");
$stmt->execute([$groupId, $disciplineId, $date]);
$result = $stmt->fetch(PDO::FETCH_ASSOC);

echo json_encode($result ?: []);
?>