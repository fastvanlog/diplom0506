<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Метод не разрешен. Используйте POST.']);
    exit;
}

// Получаем данные из POST запроса
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data) {
    echo json_encode(['error' => 'Неверный формат данных. Ожидается JSON.']);
    exit;
}

$username = trim($data['username'] ?? '');
$password = trim($data['password'] ?? '');

if (empty($username) || empty($password)) {
    echo json_encode(['error' => 'Введите логин и пароль']);
    exit;
}

// Хэшируем пароль MD5 (как в демо-данных)
$hashedPassword = md5($password);

// Ищем пользователя
$stmt = $pdo->prepare("SELECT id, username, full_name, role, group_id, faculty_id, can_edit_schedule FROM users WHERE username = ? AND password = ?");
$stmt->execute([$username, $hashedPassword]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if ($user) {
    // Сохраняем данные в сессию
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['username'] = $user['username'];
    $_SESSION['full_name'] = $user['full_name'];
    $_SESSION['role'] = $user['role'];
    $_SESSION['group_id'] = $user['group_id'];
    $_SESSION['faculty_id'] = $user['faculty_id'];
    $_SESSION['can_edit_schedule'] = $user['can_edit_schedule'];
    
    echo json_encode([
        'success' => true,
        'role' => $user['role'],
        'user' => [
            'id' => $user['id'],
            'username' => $user['username'],
            'full_name' => $user['full_name'],
            'role' => $user['role']
        ]
    ]);
} else {
    // Проверяем, существует ли такой логин вообще
    $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ?");
    $stmt->execute([$username]);
    if ($stmt->fetch()) {
        echo json_encode(['error' => 'Неверный пароль']);
    } else {
        echo json_encode(['error' => 'Пользователь с таким логином не найден']);
    }
}
?>
