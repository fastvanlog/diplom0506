<?php
require_once 'config.php';
header('Content-Type: application/json; charset=utf-8');

$studentId = $_GET['student_id'] ?? 0;

if (!$studentId) {
    echo json_encode([]);
    exit;
}

$stmt = $pdo->prepare("
    SELECT g.*, d.name as discipline_name 
    FROM grades g 
    JOIN disciplines d ON g.discipline_id = d.id 
    WHERE g.student_id = ?
    ORDER BY g.date DESC
");
$stmt->execute([$studentId]);
$grades = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode($grades);
?>