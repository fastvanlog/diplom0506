<?php
// Настройки подключения к БД
$host = 'localhost';
$db   = 'school_journal';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    die("Ошибка подключения: " . $e->getMessage());
}

// Получаем ID выбранной группы
$groupId = isset($_GET['group_id']) ? (int)$_GET['group_id'] : 1;

// 1. Списки групп
$stmtGroups = $pdo->query("SELECT * FROM groups");
$groups = $stmtGroups->fetchAll();

// 2. Студенты выбранной группы
$stmtStudents = $pdo->prepare("SELECT * FROM students WHERE group_id = ? ORDER BY full_name ASC");
$stmtStudents->execute([$groupId]);
$students = $stmtStudents->fetchAll();

// 3. Даты уроков
$dates = ['2023-09-01', '2023-09-05', '2023-09-08', '2023-09-12', '2023-09-15'];

// 4. Домашнее задание
$stmtHW = $pdo->prepare("SELECT * FROM homework WHERE group_id = ? ORDER BY date ASC");
$stmtHW->execute([$groupId]);
$homeworks = $stmtHW->fetchAll();

// Функции
function getGrade($pdo, $studentId, $date) {
    $stmt = $pdo->prepare("SELECT grade FROM grades WHERE student_id = ? AND lesson_date = ?");
    $stmt->execute([$studentId, $date]);
    $row = $stmt->fetch();
    return $row ? $row['grade'] : '';
}

function getAverage($pdo, $studentId) {
    $stmt = $pdo->prepare("SELECT AVG(grade) as avg FROM grades WHERE student_id = ?");
    $stmt->execute([$studentId]);
    $row = $stmt->fetch();
    return $row['avg'] ? round($row['avg'], 2) : '-';
}
?>

<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Журнал Группы</title>
    <!-- Подключаем твой современный CSS -->
    <link rel="stylesheet" href="style.css?v=3">
    <!-- Иконки FontAwesome (если нужны) -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body class="app-body"> <!-- Добавил класс body, если он есть в CSS -->

<div class="app-container">
    
    <!-- Шапка (используем твой стиль main-header) -->
    <header class="main-header">
        <h2><i class="fa-solid fa-book-open"></i> Журнал: <?= htmlspecialchars($groups[array_search($groupId, array_column($groups, 'id'))]['name'] ?? 'ПРОГ-1') ?></h2>
        <div class="user-info">
            <span>Преподаватель</span>
            <span class="role-badge">Админ</span>
            <a href="#" class="logout-btn">Выйти</a>
        </div>
    </header>

    <!-- Навигация (опционально, можно скрыть или оставить) -->
    <nav class="main-nav">
        <button class="nav-btn active">Журнал оценок</button>
        <button class="nav-btn disabled">Расписание</button>
        <button class="nav-btn disabled">Статистика</button>
    </nav>

    <!-- Основной контент -->
    <main class="main-content">
        
        <!-- Панель фильтров (выбор группы) -->
        <div class="filters-bar">
            <div class="control-group">
                <label>Выберите группу:</label>
                <select onchange="location.href='?group_id=' + this.value;">
                    <?php foreach ($groups as $group): ?>
                        <option value="<?= $group['id'] ?>" <?= $group['id'] == $groupId ? 'selected' : '' ?>>
                            <?= htmlspecialchars($group['name']) ?>
                        </option>
                    <?php endforeach; ?>
                </select>
            </div>
            <button class="btn-primary"><i class="fa-solid fa-save"></i> Сохранить изменения</button>
        </div>

        <!-- Сетка: Таблица слева, Д/З справа -->
        <div class="journal-grid-layout">
            
            <!-- ЛЕВАЯ ЧАСТЬ: ТАБЛИЦА -->
            <div class="journal-table-card">
                <div class="table-responsive">
                    <table class="data-table journal-specific-table">
                        <thead>
                            <tr>
                                <th rowspan="2" style="width: 40px;">#</th>
                                <th rowspan="2" style="min-width: 200px;">ФИО Студента</th>
                                
                                <?php foreach ($dates as $date): ?>
                                    <th style="min-width: 60px;">
                                        <?= date('d.m', strtotime($date)) ?>
                                        <small style="display:block; font-weight:normal; opacity:0.7"><?= date('D', strtotime($date)) ?></small>
                                    </th>
                                <?php endforeach; ?>
                                
                                <th rowspan="2" style="width: 60px;">Ср.</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php $num = 1; foreach ($students as $student): ?>
                            <tr>
                                <td><?= $num++ ?></td>
                                <td style="text-align: left; padding-left: 15px; font-weight: 500;">
                                    <?= htmlspecialchars($student['full_name']) ?>
                                </td>
                                
                                <?php foreach ($dates as $date): ?>
                                    <td class="grade-cell-input">
                                        <input type="text" class="grade-input-modern" 
                                               value="<?= getGrade($pdo, $student['id'], $date) ?>" 
                                               data-student="<?= $student['id'] ?>" 
                                               data-date="<?= $date ?>">
                                    </td>
                                <?php endforeach; ?>
                                
                                <td style="font-weight: bold; color: var(--primary);">
                                    <?= getAverage($pdo, $student['id']) ?>
                                </td>
                            </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- ПРАВАЯ ЧАСТЬ: Д/З -->
            <div class="homework-card">
                <div class="card-header">
                    <h3><i class="fa-solid fa-house-laptop"></i> Домашнее задание</h3>
                    <button class="btn-sm"><i class="fa-solid fa-plus"></i></button>
                </div>
                
                <div class="hw-list-scroll">
                    <?php if (empty($homeworks)): ?>
                        <div class="info-message">Нет активных заданий</div>
                    <?php else: ?>
                        <?php foreach ($homeworks as $hw): ?>
                            <div class="hw-item-modern">
                                <div class="hw-date-badge"><?= date('d.m', strtotime($hw['date'])) ?></div>
                                <div class="hw-text-content"><?= htmlspecialchars($hw['task_text']) ?></div>
                            </div>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </div>
            </div>

        </div>
    </main>
</div>

<!-- Скрипт сохранения -->
<script>
    document.querySelectorAll('.grade-input-modern').forEach(input => {
        input.addEventListener('blur', function() {
            const studentId = this.getAttribute('data-student');
            const date = this.getAttribute('data-date');
            const grade = this.value;

            fetch('save_grade.php', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ student_id: studentId, date: date, grade: grade })
            })
            .then(response => response.json())
            .then(data => {
                if(data.status === 'success') {
                    // Можно добавить красивое уведомление вместо reload
                    console.log('Saved');
                }
            });
        });
    });
</script>

</body>
</html>