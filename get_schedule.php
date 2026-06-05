<?php
require_once 'config.php';
header('Content-Type: application/json; charset=utf-8');

$groupId = $_GET['group_id'] ?? 0;
$teacherId = $_GET['teacher_id'] ?? 0;

$sql = "SELECT s.*, d.name as discipline_name, u.full_name as teacher_name 
        FROM schedule s 
        JOIN disciplines d ON s.discipline_id = d.id 
        JOIN users u ON s.teacher_id = u.id 
        WHERE s.group_id = ?";

$params = [$groupId];

if ($teacherId) {
    $sql .= " AND s.teacher_id = ?";
    $params[] = $teacherId;
}

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>
