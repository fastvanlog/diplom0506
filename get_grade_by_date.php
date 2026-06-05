<?php
require_once 'config.php';
$studentId = $_GET['student_id'];
$disciplineId = $_GET['discipline_id'];
$date = $_GET['date'];
$stmt = $pdo->prepare("SELECT * FROM grades WHERE student_id = ? AND discipline_id = ? AND date = ?");
$stmt->execute([$studentId, $disciplineId, $date]);
echo json_encode($stmt->fetch(PDO::FETCH_ASSOC) ?: []);
?>