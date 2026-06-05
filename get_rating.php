<?php
require_once 'config.php';
$groupId = $_GET['group_id'] ?? '';
$sql = "SELECT u.id, u.full_name, g.name as group_name, AVG(gr.grade) as avg_grade 
        FROM users u 
        LEFT JOIN grades gr ON u.id = gr.student_id 
        LEFT JOIN `groups` g ON u.group_id = g.id 
        WHERE u.role = 'student'";
if ($groupId) $sql .= " AND u.group_id = $groupId";
$sql .= " GROUP BY u.id ORDER BY avg_grade DESC";
$stmt = $pdo->query($sql);
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>