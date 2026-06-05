<?php
require_once 'config.php';
$studentId = $_GET['student_id'];
$groupId = $_GET['group_id'];
$stmt = $pdo->prepare("SELECT h.*, 
    (SELECT id FROM homework_submissions WHERE homework_id = h.id AND student_id = ?) as submitted,
    (SELECT grade FROM homework_submissions WHERE homework_id = h.id AND student_id = ?) as grade
    FROM homeworks h WHERE h.group_id = ?");
$stmt->execute([$studentId, $studentId, $groupId]);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>