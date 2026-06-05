<?php
require_once 'config.php';
$studentId = $_GET['student_id'] ?? 0;

$stmt = $pdo->prepare("
    SELECT g.*, d.name as discipline_name 
    FROM grades g 
    JOIN disciplines d ON g.discipline_id = d.id 
    WHERE g.student_id = ?
    ORDER BY g.date DESC
");
$stmt->execute([$studentId]);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>