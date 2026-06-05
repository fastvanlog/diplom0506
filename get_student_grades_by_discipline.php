<?php
require_once 'config.php';
$studentId = $_GET['student_id'] ?? 0;
$disciplineId = $_GET['discipline_id'] ?? 0;

$stmt = $pdo->prepare("
    SELECT g.*, d.name as discipline_name 
    FROM grades g 
    JOIN disciplines d ON g.discipline_id = d.id 
    WHERE g.student_id = ? AND g.discipline_id = ?
    ORDER BY g.date DESC
");
$stmt->execute([$studentId, $disciplineId]);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>