<?php
require_once 'config.php';
$studentId = $_GET['student_id'];
$stmt = $pdo->prepare("SELECT grade, date FROM grades WHERE student_id = ? ORDER BY date");
$stmt->execute([$studentId]);
$grades = $stmt->fetchAll(PDO::FETCH_ASSOC);
$avg = 0;
foreach ($grades as $g) $avg += $g['grade'];
$avg = count($grades) > 0 ? round($avg / count($grades), 2) : 0;
$dates = array_map(function($g) { return $g['date']; }, $grades);
$gradeValues = array_map(function($g) { return $g['grade']; }, $grades);
echo json_encode(['avg_grade' => $avg, 'dates' => $dates, 'grades' => $gradeValues]);
?>