<?php
require_once 'config.php';
$groupId = $_GET['group_id'] ?? 0;
$disciplineId = $_GET['discipline_id'] ?? 0;
$date = $_GET['date'] ?? date('Y-m-d');

$stmt = $pdo->prepare("
    SELECT g.* FROM grades g
    JOIN users u ON g.student_id = u.id
    WHERE u.group_id = ? AND g.discipline_id = ? AND g.date = ?
");
$stmt->execute([$groupId, $disciplineId, $date]);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>