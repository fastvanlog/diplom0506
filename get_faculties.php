<?php
require_once 'config.php';
$stmt = $pdo->query("SELECT * FROM faculties");
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>