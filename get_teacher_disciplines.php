<?php
require_once 'config.php';
$teacherId = $_GET['teacher_id'] ?? 0;
$stmt = $pdo->prepare("SELECT d.* FROM disciplines d JOIN teacher_disciplines td ON d.id = td.discipline_id WHERE td.teacher_id = ?");
$stmt->execute([$teacherId]);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>