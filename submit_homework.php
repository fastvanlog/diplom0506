<?php
require_once 'config.php';
$homeworkId = $_POST['homework_id'];
$studentId = $_POST['student_id'];
$uploadDir = '../uploads/';
if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);
$fileName = time() . '_' . basename($_FILES['file']['name']);
$uploadFile = $uploadDir . $fileName;
move_uploaded_file($_FILES['file']['tmp_name'], $uploadFile);
$stmt = $pdo->prepare("INSERT INTO homework_submissions (homework_id, student_id, file_path) VALUES (?, ?, ?)");
$stmt->execute([$homeworkId, $studentId, $fileName]);
echo json_encode(['success' => true]);
?>