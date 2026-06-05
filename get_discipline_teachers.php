<?php
require_once 'config.php';
$disciplineId = $_GET['discipline_id'] ?? 0;
$stmt = $pdo->prepare("SELECT u.id, u.full_name FROM users u JOIN teacher_disciplines td ON u.id = td.teacher_id WHERE td.discipline_id = ?");
$stmt->execute([$disciplineId]);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>