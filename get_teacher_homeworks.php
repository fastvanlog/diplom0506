<?php
require_once 'config.php';
$teacherId = $_GET['teacher_id'] ?? 0;

$stmt = $pdo->prepare("
    SELECT h.*, s.day_of_week, s.lesson_number 
    FROM homeworks h
    JOIN schedule s ON h.group_id = s.group_id AND h.discipline_id = s.discipline_id
    WHERE s.teacher_id = ?
");
$stmt->execute([$teacherId]);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>