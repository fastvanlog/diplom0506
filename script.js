// ============================================
// ГЛАВНЫЙ КОНТРОЛЛЕР ЭЛЕКТРОННОГО ЖУРНАЛА
// ============================================

// ============================================
// ГЛАВНЫЙ КОНТРОЛЛЕР ЭЛЕКТРОННОГО ЖУРНАЛА
// ============================================

let currentUser = null;
let homeworkWeekOffset = 0;
let currentWeekOffset = 0;
let studentScheduleOffset = 0;


document.addEventListener('DOMContentLoaded', async () => {
    console.log('Загрузка страницы...');
    await loadUserData();
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }
    renderNavigation();
    
    if (currentUser.role === 'admin') {
        await showAdminPanel();
    } else if (currentUser.role === 'teacher') {
        await showTeacherJournal();
    } else if (currentUser.role === 'student') {
        await showStudentGrades();
    } else {
        await showDashboard();
    }
});

async function loadUserData() {
    try {
        const response = await fetch('api/get_user_data.php');
        const data = await response.json();
        if (data.success) {
            currentUser = data.user;
            document.getElementById('userFullName').innerText = currentUser.full_name;
            document.getElementById('userRole').innerText = getRoleName(currentUser.role);
        } else {
            window.location.href = 'index.html';
        }
    } catch (error) {
        console.error('Ошибка:', error);
        window.location.href = 'index.html';
    }
}

function getRoleName(role) {
    const roles = { 'admin': 'Администратор', 'teacher': 'Преподаватель', 'student': 'Студент' };
    return roles[role] || role;
}

function renderNavigation() {
    const nav = document.getElementById('mainNav');
    nav.innerHTML = '';
    
    const buttons = [];
    
    if (currentUser.role === 'admin') {
        buttons.push({ id: 'admin_panel', name: '⚙️ Админ панель' });
        buttons.push({ id: 'schedule_all', name: '📅 Расписание' });
        buttons.push({ id: 'curriculum', name: '📚 Учебная программа' });
        buttons.push({ id: 'messages', name: '💬 Сообщения' });
    } else if (currentUser.role === 'teacher') {
        buttons.push({ id: 'journal', name: '📋 Журнал' });
        buttons.push({ id: 'my_group', name: '👥 Моя группа' });
        buttons.push({ id: 'messages', name: '💬 Сообщения' });
    
    } else if (currentUser.role === 'student') {
        buttons.push({ id: 'my_grades', name: '📖 Мои оценки' });
        buttons.push({ id: 'my_schedule', name: '📅 Расписание' });
        buttons.push({ id: 'my_homeworks', name: '📚 ДЗ' });
        buttons.push({ id: 'rating', name: '🏆 Рейтинг' });
        buttons.push({ id: 'messages', name: '💬 Сообщения' });
    }
    
    buttons.forEach(btn => {
        const button = document.createElement('button');
        button.className = 'nav-btn';
        button.innerHTML = btn.name;
        button.onclick = () => loadView(btn.id);
        nav.appendChild(button);
    });
}

async function loadView(viewName) {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="loading">Загрузка...</div>';
    
    switch(viewName) {
        case 'admin_panel':
            if (currentUser.role === 'admin') await showAdminPanel();
            break;
        case 'schedule_all':
            if (currentUser.role === 'admin') await showScheduleCalendar();
            break;
        case 'curriculum':
            if (currentUser.role === 'admin') await showCurriculum();
            break;
        case 'messages':
            await showMessages();
            break;
        case 'dashboard':
            await showDashboard();
            break;
        case 'journal':
            if (currentUser.role === 'teacher') await showTeacherJournal();
            break;
        case 'my_group':
            if (currentUser.role === 'teacher') await showMyGroup();
            break;
        case 'my_grades':
            if (currentUser.role === 'student') await showStudentGrades();
            break;
        case 'my_homeworks':
            if (currentUser.role === 'student') await showStudentHomeworks();
            break;
        case 'rating':
            if (currentUser.role === 'student') await showStudentRating();
            break;
        case 'my_schedule':
            if (currentUser.role === 'student') await showStudentSchedule();
            break;
        default:
            content.innerHTML = '<div class="info">Страница в разработке</div>';
    }
}
async function showDashboard() {
    document.getElementById('mainContent').innerHTML = '<div class="info"></div>';
}
async function showMyGroup() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="loading">Загрузка...</div>';
    
    const curatorRes = await fetch(`api/get_teacher_curator_group.php?teacher_id=${currentUser.id}`);
    const curatorData = await curatorRes.json();
    
    if (!curatorData.is_curator) {
        content.innerHTML = '<div class="info">Вы не являетесь куратором ни одной группы</div>';
        return;
    }
    
    const groupId = curatorData.group_id;
    const groupName = curatorData.group_name;
    
    const disciplinesRes = await fetch(`api/get_group_disciplines.php?group_id=${groupId}`);
    let disciplines = await disciplinesRes.json();
    disciplines = Array.isArray(disciplines) ? disciplines : [];
    
    const studentsRes = await fetch(`api/get_students_by_group.php?group_id=${groupId}`);
    let students = await studentsRes.json();
    students = Array.isArray(students) ? students : [];
    
    window.groupData = { students, disciplines, groupId, groupName };
    
    let html = `
        <h2>👥 Моя группа: <strong style="color:#667eea;">${groupName}</strong></h2>
        <div class="filters-bar" style="margin: 20px 0;">
            <label style="margin-right: 10px;">📚 Предмет:</label>
            <select id="disciplineFilter" onchange="filterGroupGrades()" style="min-width: 200px;">
                ${disciplines.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
            </select>
        </div>
        <div class="table-scroll">
    <div id="groupGradesTable"></div>
</div>
    `;
    
    content.innerHTML = html;
    await filterGroupGrades();
}

window.filterGroupGrades = async function() {
    const disciplineId = document.getElementById('disciplineFilter').value;
    const { students, disciplines, groupId } = window.groupData;
    
    if (disciplineId !== 'all') {
        let allStudentGrades = [];
        for (let student of students) {
            const gradesRes = await fetch(`api/get_student_grades_by_discipline.php?student_id=${student.id}&discipline_id=${disciplineId}`);
            let grades = await gradesRes.json();
            grades = Array.isArray(grades) ? grades : [];
            allStudentGrades.push({ student, grades });
        }
        
        let allDates = new Set();
        allStudentGrades.forEach(sg => {
            sg.grades.forEach(g => { allDates.add(g.date); });
        });
        let sortedDates = Array.from(allDates).sort();
        
        let html = `<table class="data-table">
            <thead>
                <tr><th>№</th><th>ФИО студента</th>`;
        sortedDates.forEach(date => {
    const d = new Date(date);

    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');

    html += `<th class="group-date">${day}.${month}</th>`;
});
        html += `<th>Средний балл</th>`;
        html += `</thead><tbody>`;
        
        for (let i = 0; i < students.length; i++) {
            const { student, grades } = allStudentGrades[i];
            
            const gradesByDate = {};
            grades.forEach(g => { gradesByDate[g.date] = g.grade; });
            
            let sum = 0, count = 0;
            grades.forEach(g => {
                const gradeNum = parseInt(g.grade);
                if (!isNaN(gradeNum) && gradeNum >= 2 && gradeNum <= 5) {
                    sum += gradeNum;
                    count++;
                }
            });
            const avgGrade = count > 0 ? (sum / count).toFixed(2) : '—';
            
            html += `<tr>
                <td>${i+1}</div>
                <td><strong>${student.full_name}</strong></div>`;
            
            sortedDates.forEach(date => {
                const grade = gradesByDate[date] || '—';
                html += `<td>${grade}</div>`;
            });
            html += `<td><strong>${avgGrade}</strong></div>`;
            html += `</tr>`;
        }
        html += `</tbody></tr>`;
        document.getElementById('groupGradesTable').innerHTML = html;
        return;
    }
    
    let allGrades = [];
    for (let student of students) {
        const gradesRes = await fetch(`api/get_all_student_grades.php?student_id=${student.id}`);
        let grades = await gradesRes.json();
        grades = Array.isArray(grades) ? grades : [];
        allGrades.push({ student, grades });
    }
    
    let html = `<table class="data-table"><thead><tr><th>№</th><th>ФИО студента</th>`;
    disciplines.forEach(d => { html += `<th>${d.name}</th>`; });
    html += `<th>Средний балл</th></thead><tbody>`;
    
    for (let i = 0; i < students.length; i++) {
        const { student, grades } = allGrades[i];
        
        let sum = 0, count = 0;
        grades.forEach(g => {
            const gradeNum = parseInt(g.grade);
            if (!isNaN(gradeNum) && gradeNum >= 2 && gradeNum <= 5) {
                sum += gradeNum;
                count++;
            }
        });
        const avgGrade = count > 0 ? (sum / count).toFixed(2) : '—';
        
        html += `<tr>
            <td>${i+1}</div>
            <td><strong>${student.full_name}</strong></div>`;
        
        for (let discipline of disciplines) {
            const disciplineGrades = grades.filter(g => g.discipline_id == discipline.id);
            const gradeValues = disciplineGrades.map(g => g.grade).join(', ');
            html += `<td>${gradeValues || '—'}</div>`;
        }
        html += `<td><strong>${avgGrade}</strong></div>`;
        html += `</tr>`;
    }
    html += `</tbody></table>`;
    document.getElementById('groupGradesTable').innerHTML = html;
};




window.changeTeacherWeek = function(delta) {
    teacherWeekOffset += delta;
    renderTeacherUnifiedSchedule();
};

window.renderTeacherUnifiedSchedule = async function() {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1 + (teacherWeekOffset * 7));
    startOfWeek.setHours(0, 0, 0, 0);
    
    const weekDays = [];
    const weekDates = [];
    for (let i = 0; i < 6; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        weekDays.push(date);
        weekDates.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`);
    }
    
    const weekRange = `${weekDays[0].toLocaleDateString('ru-RU')} - ${weekDays[5].toLocaleDateString('ru-RU')}`;
    const weekSpan = document.getElementById('teacherWeekRange');
    if (weekSpan) weekSpan.innerText = weekRange;
    
    let allLessons = [];
    for (let date of weekDates) {
        const scheduleRes = await fetch(`api/get_teacher_week_schedule.php?teacher_id=${currentUser.id}&date=${date}`);
        const dayLessons = await scheduleRes.json();
        for (let lesson of dayLessons) {
            lesson.date = date;
            allLessons.push(lesson);
        }
    }
    
    const lessonTimes = ['09:00 - 10:30', '10:40 - 12:10', '12:20 - 13:50', '14:00 - 15:30', '15:40 - 17:10'];
    const dayNames = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
    
    let html = '<div style="overflow-x:auto;"><table class="schedule-table-vertical">';
    html += '<thead><tr><th>Время / День</th>';
    for (let i = 0; i < 6; i++) {
        html += `<th>${dayNames[i]}<br><small>${weekDays[i].toLocaleDateString('ru-RU', {day:'numeric', month:'numeric'})}</small></th>`;
    }
    html += '</tr></thead><tbody>';
    
    for (let lesson = 1; lesson <= 5; lesson++) {
        html += `<tr>`;
        html += `<td class="time-cell-vertical"><strong>${lesson} пара</strong><br>${lessonTimes[lesson-1]}</td>`;
        
        for (let day = 1; day <= 6; day++) {
            const currentDate = weekDates[day-1];
            
            const dayLessons = allLessons.filter(l => l.day_of_week == day && l.lesson_number == lesson);
            
            const replacementItem = dayLessons.find(l => l.is_replacement === true);
            const regularItem = dayLessons.find(l => l.is_replacement !== true);
            
            const item = replacementItem || regularItem;
            
            if (item) {
                const replacementBadge = item.is_replacement ? '<span class="replacement-badge">ЗАМЕНА</span>' : '';
                
                let homework = null;
                try {
                    const hwRes = await fetch(`api/get_homework_by_date.php?group_id=${item.group_id}&discipline_id=${item.discipline_id}&date=${currentDate}`);
                    homework = await hwRes.json();
                } catch(e) {}
                const hasHomework = homework && homework.title;
                
                html += `<td class="schedule-cell-vertical" style="cursor:pointer; background:#f8f9fa;" onclick="showLessonActions(${item.group_id}, ${item.discipline_id}, '${currentDate}', '${item.discipline_name}', '${item.group_name}')">
                    <strong>${item.discipline_name}${replacementBadge}</strong><br>
                    Группа: ${item.group_name}<br>
                    <span class="room">📍 ${item.room || '—'}</span>
                    <div style="margin-top: 8px; display: flex; gap: 8px; justify-content: center;">
                        <span style="background:#667eea; color:white; padding:2px 8px; border-radius:12px; font-size:10px;">📝 Оценки</span>
                        <span style="background:#10b981; color:white; padding:2px 8px; border-radius:12px; font-size:10px;">${hasHomework ? '📖 ДЗ есть' : '✏️ ДЗ'}</span>
                    </div>
                  </td>`;
            } else {
                html += `<td class="schedule-cell-vertical empty">—</td>`;
            }
        }
        html += `</tr>`;
    }
    html += '</tbody></table></div>';
    
    const calendarDiv = document.getElementById('teacherScheduleCalendar');
    if (calendarDiv) calendarDiv.innerHTML = html;
};

window.showLessonActions = function(groupId, disciplineId, date, disciplineName, groupName) {
    showModal(`
        <h3>📚 ${disciplineName}</h3>
        <p><strong>Группа:</strong> ${groupName}</p>
        <p><strong>Дата:</strong> ${date}</p>
        <hr>
        <div style="display: flex; flex-direction: column; gap: 15px; margin-top: 20px;">
            <button class="btn-primary" onclick="closeModal(); openGradesModal(${groupId}, ${disciplineId}, '${date}', '${disciplineName}', '${groupName}')" style="padding: 12px;">
                📝 Выставить оценки
            </button>
            <button class="btn-primary" onclick="closeModal(); openHomeworkForLesson(${groupId}, ${disciplineId}, '${date}', '${disciplineName}', '${groupName}')" style="padding: 12px; background: #10b981;">
                📖 Дать домашнее задание
            </button>
        </div>
    `);
};

window.openGradesModal = async function(groupId, disciplineId, date, disciplineName, groupName) {
    const studentsRes = await fetch(`api/get_students_by_group.php?group_id=${groupId}`);
    let students = await studentsRes.json();
    students = Array.isArray(students) ? students : [];
    
    if (!students || !students.length) {
        alert('Нет студентов в группе!');
        return;
    }
    
    const gradesRes = await fetch(`api/get_grades_by_date_discipline.php?group_id=${groupId}&discipline_id=${disciplineId}&date=${date}`);
    let grades = await gradesRes.json();
    const gradesMap = {};
    if (Array.isArray(grades)) {
        grades.forEach(g => { gradesMap[g.student_id] = g; });
    }
    
    let studentsHtml = `
        <h3>📚 ${disciplineName}</h3>
        <p><strong>Группа:</strong> ${groupName}</p>
        <p><strong>Дата:</strong> ${date}</p>
        <table class="data-table" style="margin-top:15px;">
            <thead>
                <tr><th>№</th><th>ФИО студента</th><th>Оценка</th></tr>
            </thead>
            <tbody>
    `;
    
    students.forEach((student, idx) => {
        const grade = gradesMap[student.id];
        const gradeValue = grade ? grade.grade : '';
        
        studentsHtml += `
            <tr>
                <td>${idx+1}</td>
                <td>${student.full_name}</td>
                <td>
                    <select class="grade-select" data-student-id="${student.id}" data-discipline-id="${disciplineId}" data-date="${date}" onchange="saveGradeFromModal(this)">
                        <option value="">—</option>
                        <option value="5" ${gradeValue == 5 ? 'selected' : ''}>5 (Отлично)</option>
                        <option value="4" ${gradeValue == 4 ? 'selected' : ''}>4 (Хорошо)</option>
                        <option value="3" ${gradeValue == 3 ? 'selected' : ''}>3 (Удовл.)</option>
                        <option value="2" ${gradeValue == 2 ? 'selected' : ''}>2 (Неудовл.)</option>
                        <option value="н" ${gradeValue == 'н' ? 'selected' : ''}>н (Нет)</option>
                        <option value="б" ${gradeValue == 'б' ? 'selected' : ''}>б (Болеет)</option>
                        <option value="о" ${gradeValue == 'о' ? 'selected' : ''}>о (Опоздание)</option>
                    </select>
                 </div>
            </tr>
        `;
    });
    
    studentsHtml += `</tbody></td>`;
    showModal(studentsHtml);
};

window.openHomeworkForLesson = async function(groupId, disciplineId, date, disciplineName, groupName) {
    const hwRes = await fetch(`api/get_homework_by_date.php?group_id=${groupId}&discipline_id=${disciplineId}&date=${date}`);
    let existingHomework = await hwRes.json();
    
    showModal(`
        <h3>📝 Домашнее задание</h3>
        <p><strong>Дисциплина:</strong> ${disciplineName}</p>
        <p><strong>Группа:</strong> ${groupName}</p>
        <p><strong>Дата:</strong> ${date}</p>
        <hr>
        <form id="homeworkForm">
            <div class="form-group">
                <label>Название задания</label>
                <input type="text" id="hw_title" class="hw-title" value="${existingHomework.title || ''}" required>
            </div>
            <div class="form-group">
                <label>Описание задания</label>
                <textarea id="hw_description" class="hw-desc" rows="5">${existingHomework.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label>Дедлайн</label>
                <input type="date" id="hw_deadline" class="hw-deadline" value="${existingHomework.deadline || date}">
            </div>
            <button type="submit" class="btn-primary">💾 Сохранить домашнее задание</button>
        </form>
    `);
    
    document.getElementById('homeworkForm').onsubmit = async (e) => {
        e.preventDefault();
        
        const title = document.getElementById('hw_title').value;
        const description = document.getElementById('hw_description').value;
        const deadline = document.getElementById('hw_deadline').value;
        
        if (!title) {
            alert('Введите название задания');
            return;
        }
        
        await fetch('api/save_homework.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                group_id: groupId,
                discipline_id: disciplineId,
                teacher_id: currentUser.id,
                title: title,
                description: description,
                deadline: deadline,
                date: date
            })
        });
        
        alert('Домашнее задание сохранено!');
        closeModal();
        renderTeacherUnifiedSchedule();
    };
};


async function loadTeacherLessons() {
    const res = await fetch(`api/get_teacher_lessons.php?teacher_id=${currentUser.id}`);
    let lessons = await res.json();
    lessons = Array.isArray(lessons) ? lessons : [];
    
    const select = document.getElementById('journalLessonSelect');
    lessons.forEach(lesson => {
        const option = document.createElement('option');
        option.value = JSON.stringify({
            group_id: lesson.group_id,
            discipline_id: lesson.discipline_id,
            date: lesson.date,
            group_name: lesson.group_name,
            discipline_name: lesson.discipline_name
        });
        option.textContent = `${lesson.date} - ${lesson.discipline_name} (${lesson.group_name})`;
        select.appendChild(option);
    });
}

window.loadJournalLesson = async function() {
    const select = document.getElementById('journalLessonSelect');
    const selectedValue = select.value;
    if (!selectedValue) {
        document.getElementById('journalStudentsTable').innerHTML = '';
        return;
    }
    
    const lesson = JSON.parse(selectedValue);
    const groupId = lesson.group_id;
    const disciplineId = lesson.discipline_id;
    const date = lesson.date;
    
    const studentsRes = await fetch(`api/get_students_by_group.php?group_id=${groupId}`);
    let students = await studentsRes.json();
    students = Array.isArray(students) ? students : [];
    
    const gradesRes = await fetch(`api/get_grades_by_date_discipline.php?group_id=${groupId}&discipline_id=${disciplineId}&date=${date}`);
    let grades = await gradesRes.json();
    const gradesMap = {};
    (Array.isArray(grades) ? grades : []).forEach(g => { gradesMap[g.student_id] = g; });
    
    let html = `
        <h3>📚 ${lesson.discipline_name} | Группа: ${lesson.group_name} | Дата: ${date}</h3>
        <table class="data-table">
            <thead>
                <tr><th>№</th><th>ФИО студента</th><th>Оценка</th></tr>
            </thead>
            <tbody>
    `;
    
    students.forEach((student, idx) => {
        const grade = gradesMap[student.id];
        const gradeValue = grade ? grade.grade : '';
        
        html += `
            <tr>
                <td>${idx+1}</td>
                <td>${student.full_name}</td>
                <td>
                    <select class="grade-select" data-student-id="${student.id}" data-discipline-id="${disciplineId}" data-date="${date}" onchange="saveGradeInline(this)">
                        <option value="">—</option>
                        <option value="5" ${gradeValue == 5 ? 'selected' : ''}>5 (Отлично)</option>
                        <option value="4" ${gradeValue == 4 ? 'selected' : ''}>4 (Хорошо)</option>
                        <option value="3" ${gradeValue == 3 ? 'selected' : ''}>3 (Удовл.)</option>
                        <option value="2" ${gradeValue == 2 ? 'selected' : ''}>2 (Неудовл.)</option>
                        <option value="н" ${gradeValue == 'н' ? 'selected' : ''}>н (Нет)</option>
                        <option value="б" ${gradeValue == 'б' ? 'selected' : ''}>б (Болеет)</option>
                        <option value="о" ${gradeValue == 'о' ? 'selected' : ''}>о (Опоздание)</option>
                    </select>
                 </div>
            </tr>
        `;
    });
    
    html += `</tbody></table>`;
    document.getElementById('journalStudentsTable').innerHTML = html;
};

window.saveGradeInline = async function(select) {
    const studentId = select.getAttribute('data-student-id');
    const disciplineId = select.getAttribute('data-discipline-id');
    const date = select.getAttribute('data-date');
    const grade = select.value;
    
    if (!grade) return;
    
    await fetch('api/set_grade.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            student_id: studentId,
            discipline_id: disciplineId,
            grade: grade,
            comment: '',
            date: date,
            teacher_id: currentUser.id
        })
    });
    
    select.style.backgroundColor = '#d4edda';
    setTimeout(() => { select.style.backgroundColor = ''; }, 500);
};


let currentJournalGroupId = null;
let currentJournalDisciplineId = null;
let currentJournalDates = [];

async function showTeacherJournal() {
    console.log('=== showTeacherJournal START ===');
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="loading">Загрузка журнала...</div>';

    try {
        console.log('Fetching groups and disciplines...');
        const [groupsRes, disciplinesRes] = await Promise.all([
            fetch('api/get_groups.php'),
            fetch(`api/get_teacher_disciplines.php?teacher_id=${currentUser.id}`)
        ]);

        let groups = await groupsRes.json();
        let disciplines = await disciplinesRes.json();
        groups = Array.isArray(groups) ? groups : [];
        disciplines = Array.isArray(disciplines) ? disciplines : [];
        console.log('Groups:', groups.length, 'Disciplines:', disciplines.length);

    if (disciplines.length === 0) {
        content.innerHTML = '<div class="info">У вас нет назначенных дисциплин. Обратитесь к администратору.</div>';
        return;
    }

    content.innerHTML = `
        <div class="journal-header">
            <div class="journal-title">
                <h2>📋 Журнал оценок</h2>
                <span class="journal-year">2025/2026 учебный год</span>
            </div>
            <div class="journal-controls">
                <div class="control-group">
                    <label>Группа</label>
                    <select id="journalGroupSelect" onchange="changeJournalGroup()">
                        <option value="">Выберите группу</option>
                        ${groups.map(g => `<option value="${g.id}">${g.name}</option>`).join('')}
                    </select>
                </div>
                <div class="control-group">
                    <label>Предмет</label>
                    <select id="journalDisciplineSelect" onchange="changeJournalDiscipline()">
                        <option value="">Выберите предмет</option>
                        ${disciplines.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
                    </select>
                </div>
                <div class="control-group">
                    <label>Период</label>
                    <div class="period-tabs">
                        <button class="period-btn active" data-period="1">1 семестр</button>
                        <button class="period-btn" data-period="2">2 семестр</button>
                        <button class="period-btn" data-period="year">Год</button>
                    </div>
                </div>
            </div>
        </div>
        <div id="journalContent"></div>
    `;

    document.querySelectorAll('.period-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            if (currentJournalGroupId && currentJournalDisciplineId) {
                renderGradeJournal();
            }
        });
    });
    } catch (error) {
        console.error('=== showTeacherJournal ERROR ===', error);
        content.innerHTML = '<div class="error">Ошибка загрузки журнала: ' + error.message + '</div>';
    }
}

window.changeJournalGroup = async function() {
    const groupId = document.getElementById('journalGroupSelect').value;
    currentJournalGroupId = groupId;
    if (groupId && currentJournalDisciplineId) {
        await renderGradeJournal();
    }
};

window.changeJournalDiscipline = async function() {
    const disciplineId = document.getElementById('journalDisciplineSelect').value;
    currentJournalDisciplineId = disciplineId;
    if (disciplineId && currentJournalGroupId) {
        await renderGradeJournal();
    }
};

async function renderGradeJournal() {
    const content = document.getElementById('journalContent');
    if (!content) return;

    content.innerHTML = '<div class="loading">Загрузка данных журнала...</div>';

    const groupId = currentJournalGroupId;
    const disciplineId = currentJournalDisciplineId;

    const studentsRes = await fetch(`api/get_students_by_group.php?group_id=${groupId}`);
    let students = await studentsRes.json();
    students = Array.isArray(students) ? students : [];

    if (students.length === 0) {
        content.innerHTML = '<div class="info">В группе нет студентов</div>';
        return;
    }

    const today = new Date();
    const dates = [];
    for (let i = 14; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i * 2);
        const dateStr = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
        dates.push(dateStr);
    }
    currentJournalDates = dates;

    const gradesMap = {};
    for (let student of students) {
        const gradesRes = await fetch(`api/get_student_grades_by_discipline.php?student_id=${student.id}&discipline_id=${disciplineId}`);
        let grades = await gradesRes.json();
        grades = Array.isArray(grades) ? grades : [];
        gradesMap[student.id] = {};
        grades.forEach(g => {
            gradesMap[student.id][g.date] = g;
        });
    }

    const topicsRes = await fetch(`api/get_lesson_topics.php?group_id=${groupId}&discipline_id=${disciplineId}`);
    let topics = await topicsRes.json();
    topics = Array.isArray(topics) ? topics : [];
    const topicsMap = {};
    topics.forEach(t => { topicsMap[t.date] = t.topic; });

    const hwRes = await fetch(`api/get_homeworks.php?group_id=${groupId}&discipline_id=${disciplineId}`);
    let homeworks = await hwRes.json();
    homeworks = Array.isArray(homeworks) ? homeworks : [];
    const hwMap = {};
    homeworks.forEach(h => { hwMap[h.homework_date || h.date] = h; });

    let html = `
        <div class="grade-journal-layout">
            <div class="grades-table-section">
                <div class="grades-table-wrapper">
                    <table class="grades-journal-table">
                        <thead>
                            <tr>
                                <th class="col-num">№</th>
                                <th class="col-name">ФИО</th>
                                ${dates.map((date) => {
                                    const d = new Date(date);
                                    const dayNum = String(d.getDate()).padStart(2, '0');
                                    const monthNum = String(d.getMonth() + 1).padStart(2, '0');
                                    const dayShort = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'][d.getDay()];
                                    return `<th class="col-date">
                                        <div class="date-header">
                                            <span class="day-num">${dayNum}.${monthNum}</span>
                                            <span class="day-info">${dayShort.toLowerCase()}</span>
                                        </div>
                                    </th>`;
                                        
                                            
                                            
                                        
                                    
                                }).join('')}
                                <th class="col-avg">Ср.<br>балл</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${students.map((student, idx) => {
                                let sum = 0, count = 0;
                                let cells = dates.map(date => {
                                    const grade = gradesMap[student.id]?.[date];
                                    const gradeVal = grade ? grade.grade : '';
                                    let gradeClass = '';
                                    if (gradeVal == 5) gradeClass = 'grade-5';
                                    else if (gradeVal == 4) gradeClass = 'grade-4';
                                    else if (gradeVal == 3) gradeClass = 'grade-3';
                                    else if (gradeVal == 2) gradeClass = 'grade-2';
                                    else if (gradeVal == 'н') gradeClass = 'grade-n';
                                    else if (gradeVal == 'б') gradeClass = 'grade-b';
                                    else if (gradeVal == 'о') gradeClass = 'grade-o';

                                    if (gradeVal && !isNaN(parseInt(gradeVal))) {
                                        sum += parseInt(gradeVal);
                                        count++;
                                    }

                                    return `<td class="grade-cell ${gradeClass}" 
                                        data-student="${student.id}" data-date="${date}"
                                        onclick="editGradeCell(this, ${student.id}, '${date}', ${disciplineId})">
                                        <span class="grade-value">${gradeVal || ''}</span>
                                    </td>`;
                                }).join('');

                                const avg = count > 0 ? (sum / count).toFixed(2) : '—';

                                return `<tr>
                                    <td class="col-num">${idx + 1}</td>
                                    <td class="col-name">
                                        <span class="student-name">${student.full_name}</span>
                                    </td>
                                    ${cells}
                                    <td class="col-avg" data-student-avg="${student.id}">${avg}</td>
                                </tr>`;
                            }).join('')}
                            
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="topics-panel-section">
                <div class="topics-panel-header">
                    <h3>📅 Занятия и задания</h3>
                </div>
                <div class="topics-list">
                    ${dates.map(date => {
                        const d = new Date(date);
                        const dayNum = d.getDate();
                        const monthNum = d.getMonth() + 1;
                        const dayName = ['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'][d.getDay()];
                        const topic = topicsMap[date] || '';
                        const hw = hwMap[date];

                        return `
                            <div class="topic-item" data-date="${date}">
                                <div class="topic-date-row">
                                    <span class="topic-day-num">${dayNum}</span>
                                    <span class="topic-day-info">${monthNum} — ${dayName}</span>
                                </div>
                                <div class="topic-content">
                                    <div class="topic-field">
                                        <label>Тема урока</label>
                                        <input type="text" 
                                            class="topic-input" 
                                            value="${topic.replace(/"/g, '&quot;')}" 
                                            placeholder="Добавить тему..."
                                            onblur="saveLessonTopic('${date}', this.value)"
                                            onkeydown="if(event.key==='Enter'){this.blur();}">
                                    </div>
                                    <div class="homework-field">
                                        <label>Домашнее задание</label>
                                        <div class="homework-display">
                                            ${hw ? `
                                                <span class="hw-title">${hw.title}</span>
                                                <span class="hw-desc">${hw.description || ''}</span>
                                            ` : `<span class="hw-empty">Нет задания</span>`}
                                        </div>
                                        <button class="btn-homework" onclick="openHomeworkForJournal(${groupId}, ${disciplineId}, '${date}')">
                                            ${hw ? '✏️ Изменить ДЗ' : '➕ Добавить ДЗ'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>
    `;

    content.innerHTML = html;
}

window.editGradeCell = function(cell, studentId, date, disciplineId) {
    if (cell.querySelector('input')) return;

    const currentValue = cell.querySelector('.grade-value')?.textContent || '';
    const gradeClass = cell.className;

    cell.innerHTML = `<input type="text" 
        class="grade-inline-input" 
        value="${currentValue}" 
        maxlength="1"
        data-old="${currentValue}"
        onblur="saveInlineGrade(this, ${studentId}, '${date}', ${disciplineId})"
        onkeydown="if(event.key==='Enter'){this.blur(); event.preventDefault();} else if(event.key==='Escape'){cancelInlineGrade(this, '${currentValue}');}"
        oninput="this.value = this.value.replace(/[^2345нбоНБО]/g, '').slice(0,1);"
    />`;

    const input = cell.querySelector('input');
    input.focus();
    input.select();
};

window.cancelInlineGrade = function(input, oldValue) {
    const cell = input.closest('td');
    cell.innerHTML = `<span class="grade-value">${oldValue}</span>`;
    updateGradeCellStyle(cell, oldValue);
};

window.saveInlineGrade = async function(input, studentId, date, disciplineId) {
    const cell = input.closest('td');
    const oldValue = input.getAttribute('data-old');
    const newValue = input.value.trim();

    if (newValue === oldValue) {
        cell.innerHTML = `<span class="grade-value">${newValue}</span>`;
        updateGradeCellStyle(cell, newValue);
        return;
    }

    await fetch('api/set_grade.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            student_id: studentId,
            discipline_id: disciplineId,
            grade: newValue,
            comment: '',
            date: date,
            teacher_id: currentUser.id
        })
    });

    // Update cell
    cell.innerHTML = `<span class="grade-value">${newValue}</span>`;
    updateGradeCellStyle(cell, newValue);

    await recalculateStudentAvg(studentId);

    await recalculateDateAvg(date);
};

function updateGradeCellStyle(cell, grade) {
    cell.className = 'grade-cell';
    if (grade == 5) cell.classList.add('grade-5');
    else if (grade == 4) cell.classList.add('grade-4');
    else if (grade == 3) cell.classList.add('grade-3');
    else if (grade == 2) cell.classList.add('grade-2');
    else if (grade == 'н') cell.classList.add('grade-n');
    else if (grade == 'б') cell.classList.add('grade-b');
    else if (grade == 'о') cell.classList.add('grade-o');
}

async function recalculateDateAvg(date) {
    const disciplineId = currentJournalDisciplineId;
    const groupId = currentJournalGroupId;

    const studentsRes = await fetch(`api/get_students_by_group.php?group_id=${groupId}`);
    let students = await studentsRes.json();
    students = Array.isArray(students) ? students : [];

    let dateSum = 0, dateCount = 0;
    for (let student of students) {
        const gradesRes = await fetch(`api/get_student_grades_by_discipline.php?student_id=${student.id}&discipline_id=${disciplineId}`);
        let grades = await gradesRes.json();
        grades = Array.isArray(grades) ? grades : [];
        const grade = grades.find(g => g.date === date);
        const gradeVal = grade ? grade.grade : '';
        if (gradeVal && !isNaN(parseInt(gradeVal))) {
            dateSum += parseInt(gradeVal);
            dateCount++;
        }
    }

    const dateAvg = dateCount > 0 ? (dateSum / dateCount).toFixed(2) : '—';

    const avgRow = document.querySelector('.avg-row');
    if (avgRow) {
        const dateIndex = currentJournalDates.indexOf(date);
        if (dateIndex !== -1) {
            const cells = avgRow.querySelectorAll('td');
            const avgCell = cells[2 + dateIndex];
            if (avgCell) avgCell.textContent = dateAvg;
        }
    }
}

window.openGradeCellEditor = async function(studentId, date, disciplineId, studentName) {
    const groupId = currentJournalGroupId;

    const gradesRes = await fetch(`api/get_grades_by_date_discipline.php?group_id=${groupId}&discipline_id=${disciplineId}&date=${date}`);
    let grades = await gradesRes.json();
    grades = Array.isArray(grades) ? grades : [];
    const existing = grades.find(g => g.student_id == studentId);
    const currentGrade = existing ? existing.grade : '';

    showModal(`
        <h3>📝 Оценка</h3>
        <p><strong>Студент:</strong> ${studentName}</p>
        <p><strong>Дата:</strong> ${date}</p>
        <div class="grade-picker">
            <button class="grade-btn ${currentGrade == '5' ? 'selected' : ''}" data-grade="5" onclick="selectGrade(this)">5</button>
            <button class="grade-btn ${currentGrade == '4' ? 'selected' : ''}" data-grade="4" onclick="selectGrade(this)">4</button>
            <button class="grade-btn ${currentGrade == '3' ? 'selected' : ''}" data-grade="3" onclick="selectGrade(this)">3</button>
            <button class="grade-btn ${currentGrade == '2' ? 'selected' : ''}" data-grade="2" onclick="selectGrade(this)">2</button>
            <button class="grade-btn grade-mark ${currentGrade == 'н' ? 'selected' : ''}" data-grade="н" onclick="selectGrade(this)">н</button>
            <button class="grade-btn grade-mark ${currentGrade == 'б' ? 'selected' : ''}" data-grade="б" onclick="selectGrade(this)">б</button>
            <button class="grade-btn grade-mark ${currentGrade == 'о' ? 'selected' : ''}" data-grade="о" onclick="selectGrade(this)">о</button>
            <button class="grade-btn grade-clear ${currentGrade === '' ? 'selected' : ''}" data-grade="" onclick="selectGrade(this)">—</button>
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="saveJournalGrade(${studentId}, '${date}', ${disciplineId}, '${studentName.replace(/'/g, "\'")}')">💾 Сохранить</button>
            <button class="btn-secondary" onclick="closeModal()">Отмена</button>
        </div>
    `);

    window._currentGradeSelection = currentGrade;
};

window.openGradeCellEditor = async function(studentId, date, disciplineId, studentName) {
    const groupId = currentJournalGroupId;

    const gradesRes = await fetch(`api/get_grades_by_date_discipline.php?group_id=${groupId}&discipline_id=${disciplineId}&date=${date}`);
    let grades = await gradesRes.json();
    grades = Array.isArray(grades) ? grades : [];
    const existing = grades.find(g => g.student_id == studentId);
    const currentGrade = existing ? existing.grade : '';

    showModal(`
        <h3>📝 Оценка</h3>
        <p><strong>Студент:</strong> ${studentName}</p>
        <p><strong>Дата:</strong> ${date}</p>
        <div class="grade-picker">
            <button class="grade-btn ${currentGrade == '5' ? 'selected' : ''}" data-grade="5" onclick="selectGrade(this)">5</button>
            <button class="grade-btn ${currentGrade == '4' ? 'selected' : ''}" data-grade="4" onclick="selectGrade(this)">4</button>
            <button class="grade-btn ${currentGrade == '3' ? 'selected' : ''}" data-grade="3" onclick="selectGrade(this)">3</button>
            <button class="grade-btn ${currentGrade == '2' ? 'selected' : ''}" data-grade="2" onclick="selectGrade(this)">2</button>
            <button class="grade-btn grade-mark ${currentGrade == 'н' ? 'selected' : ''}" data-grade="н" onclick="selectGrade(this)">н</button>
            <button class="grade-btn grade-mark ${currentGrade == 'б' ? 'selected' : ''}" data-grade="б" onclick="selectGrade(this)">б</button>
            <button class="grade-btn grade-mark ${currentGrade == 'о' ? 'selected' : ''}" data-grade="о" onclick="selectGrade(this)">о</button>
            <button class="grade-btn grade-clear ${currentGrade === '' ? 'selected' : ''}" data-grade="" onclick="selectGrade(this)">—</button>
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="saveJournalGrade(${studentId}, '${date}', ${disciplineId}, '${studentName.replace(/'/g, "\'")}')">💾 Сохранить</button>
            <button class="btn-secondary" onclick="closeModal()">Отмена</button>
        </div>
    `);

    window._currentGradeSelection = currentGrade;
};

window.selectGrade = function(btn) {
    document.querySelectorAll('.grade-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    window._currentGradeSelection = btn.getAttribute('data-grade');
};

window.saveJournalGrade = async function(studentId, date, disciplineId, studentName) {
    const grade = window._currentGradeSelection;

    await fetch('api/set_grade.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            student_id: studentId,
            discipline_id: disciplineId,
            grade: grade,
            comment: '',
            date: date,
            teacher_id: currentUser.id
        })
    });

    closeModal();

    const cell = document.querySelector(`td[data-student="${studentId}"][data-date="${date}"]`);
    if (cell) {
        cell.textContent = grade || '—';
        cell.className = 'grade-cell';
        if (grade == 5) cell.classList.add('grade-5');
        else if (grade == 4) cell.classList.add('grade-4');
        else if (grade == 3) cell.classList.add('grade-3');
        else if (grade == 2) cell.classList.add('grade-2');
        else if (grade == 'н') cell.classList.add('grade-n');
        else if (grade == 'б') cell.classList.add('grade-b');
        else if (grade == 'о') cell.classList.add('grade-o');
    }

    await recalculateStudentAvg(studentId);
};

async function recalculateStudentAvg(studentId) {
    const disciplineId = currentJournalDisciplineId;
    const gradesRes = await fetch(`api/get_student_grades_by_discipline.php?student_id=${studentId}&discipline_id=${disciplineId}`);
    let grades = await gradesRes.json();
    grades = Array.isArray(grades) ? grades : [];

    let sum = 0, count = 0;
    grades.forEach(g => {
        const num = parseInt(g.grade);
        if (!isNaN(num) && num >= 2 && num <= 5) {
            sum += num;
            count++;
        }
    });

    const avg = count > 0 ? (sum / count).toFixed(2) : '—';

    const row = document.querySelector(`td[data-student="${studentId}"]`)?.closest('tr');
    if (row) {
        const avgCell = row.querySelector('.col-avg');
        if (avgCell) avgCell.textContent = avg;
    }
}

window.saveLessonTopic = async function(date, topic) {
    await fetch('api/save_lesson_topic.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            group_id: currentJournalGroupId,
            discipline_id: currentJournalDisciplineId,
            date: date,
            topic: topic
        })
    });
};

window.openHomeworkForJournal = async function(groupId, disciplineId, date) {
    const hwRes = await fetch(`api/get_homework_by_date.php?group_id=${groupId}&discipline_id=${disciplineId}&date=${date}`);
    let existingHomework = await hwRes.json();

    showModal(`
        <h3>📝 Домашнее задание</h3>
        <p><strong>Дата:</strong> ${date}</p>
        <hr>
        <form id="journalHomeworkForm">
            <div class="form-group">
                <label>Название задания</label>
                <input type="text" id="hw_title" class="hw-title" value="${existingHomework.title || ''}" required>
            </div>
            <div class="form-group">
                <label>Описание задания</label>
                <textarea id="hw_description" class="hw-desc" rows="5">${existingHomework.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label>Дедлайн</label>
                <input type="date" id="hw_deadline" class="hw-deadline" value="${existingHomework.deadline || date}">
            </div>
            <button type="submit" class="btn-primary">💾 Сохранить домашнее задание</button>
        </form>
    `);

    document.getElementById('journalHomeworkForm').onsubmit = async (e) => {
        e.preventDefault();

        const title = document.getElementById('hw_title').value;
        const description = document.getElementById('hw_description').value;
        const deadline = document.getElementById('hw_deadline').value;

        if (!title) {
            alert('Введите название задания');
            return;
        }

        await fetch('api/save_homework.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                group_id: groupId,
                discipline_id: disciplineId,
                teacher_id: currentUser.id,
                title: title,
                description: description,
                deadline: deadline,
                date: date
            })
        });

        closeModal();
        renderGradeJournal();
    };
};

let teacherWeekOffset = 0;

async function showTeacherScheduleView() {
    const content = document.getElementById('mainContent');
    content.innerHTML = `
        <div class="filters-bar">
            <div style="display: flex; gap: 20px; align-items: center;">
                <button class="btn-primary" onclick="changeTeacherWeek(-1)">◀ Предыдущая неделя</button>
                <span id="teacherWeekRange" style="font-weight:bold;"></span>
                <button class="btn-primary" onclick="changeTeacherWeek(1)">Следующая неделя ▶</button>
            </div>
        </div>
        <div id="teacherScheduleCalendar"></div>
    `;
    teacherWeekOffset = 0;
    await renderTeacherUnifiedSchedule();
}

window.changeTeacherWeek = function(delta) {
    teacherWeekOffset += delta;
    renderTeacherUnifiedSchedule();
}

window.renderTeacherUnifiedSchedule = async function() {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1 + (teacherWeekOffset * 7));
    startOfWeek.setHours(0, 0, 0, 0);
    
    const weekDays = [];
    const weekDates = [];
    for (let i = 0; i < 6; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        weekDays.push(date);
        weekDates.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`);
    }
    
    const weekRange = `${weekDays[0].toLocaleDateString('ru-RU')} - ${weekDays[5].toLocaleDateString('ru-RU')}`;
    const weekSpan = document.getElementById('teacherWeekRange');
    if (weekSpan) weekSpan.innerText = weekRange;
    
    let allLessons = [];
    for (let date of weekDates) {
        const scheduleRes = await fetch(`api/get_teacher_week_schedule.php?teacher_id=${currentUser.id}&date=${date}`);
        const dayLessons = await scheduleRes.json();
        for (let lesson of dayLessons) {
            lesson.date = date;
            allLessons.push(lesson);
        }
    }
    
    const lessonTimes = ['09:00 - 10:30', '10:40 - 12:10', '12:20 - 13:50', '14:00 - 15:30', '15:40 - 17:10'];
    const dayNames = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
    
    let html = '<div style="overflow-x:auto;"><table class="schedule-table-vertical">';
    html += '<thead><tr><th>Время / День</th>';
    for (let i = 0; i < 6; i++) {
        html += `<th>${dayNames[i]}<br><small>${weekDays[i].toLocaleDateString('ru-RU', {day:'numeric', month:'numeric'})}</small></th>`;
    }
    html += '</tr></thead><tbody>';
    
    for (let lesson = 1; lesson <= 5; lesson++) {
        html += `<tr>`;
        html += `<td class="time-cell-vertical"><strong>${lesson} пара</strong><br>${lessonTimes[lesson-1]}</td>`;
        
        for (let day = 1; day <= 6; day++) {
            const currentDate = weekDates[day-1];
            
            const dayLessons = allLessons.filter(l => l.day_of_week == day && l.lesson_number == lesson);
            
            const replacementItem = dayLessons.find(l => l.is_replacement === true);
            const regularItem = dayLessons.find(l => l.is_replacement !== true);
            
            const item = replacementItem || regularItem;
            
            if (item) {
                const replacementBadge = item.is_replacement ? '<span class="replacement-badge">ЗАМЕНА</span>' : '';
                
                let homework = null;
                try {
                    const hwRes = await fetch(`api/get_homework_by_date.php?group_id=${item.group_id}&discipline_id=${item.discipline_id}&date=${currentDate}`);
                    homework = await hwRes.json();
                } catch(e) {}
                const hasHomework = homework && homework.title;
                
                html += `<td class="schedule-cell-vertical" style="cursor:pointer; background:#f8f9fa;" onclick="showLessonActions(${item.group_id}, ${item.discipline_id}, '${currentDate}', '${item.discipline_name}', '${item.group_name}')">
                    <strong>${item.discipline_name}${replacementBadge}</strong><br>
                    Группа: ${item.group_name}<br>
                    <span class="room">📍 ${item.room || '—'}</span>
                    <div style="margin-top: 8px; display: flex; gap: 8px; justify-content: center;">
                        <span style="background:#667eea; color:white; padding:2px 8px; border-radius:12px; font-size:10px;">📝 Оценки</span>
                        <span style="background:#10b981; color:white; padding:2px 8px; border-radius:12px; font-size:10px;">${hasHomework ? '📖 ДЗ есть' : '✏️ ДЗ'}</span>
                    </div>
                  </td>`;
            } else {
                html += `<td class="schedule-cell-vertical empty">—</td>`;
            }
        }
        html += `</tr>`;
    }
    html += '</tbody></table></div>';
    
    const calendarDiv = document.getElementById('teacherScheduleCalendar');
    if (calendarDiv) calendarDiv.innerHTML = html;
}

window.showLessonActions = function(groupId, disciplineId, date, disciplineName, groupName) {
    showModal(`
        <h3>📚 ${disciplineName}</h3>
        <p><strong>Группа:</strong> ${groupName}</p>
        <p><strong>Дата:</strong> ${date}</p>
        <hr>
        <div style="display: flex; flex-direction: column; gap: 15px; margin-top: 20px;">
            <button class="btn-primary" onclick="closeModal(); openGradesModal(${groupId}, ${disciplineId}, '${date}', '${disciplineName}', '${groupName}')" style="padding: 12px;">
                📝 Выставить оценки
            </button>
            <button class="btn-primary" onclick="closeModal(); openHomeworkForLesson(${groupId}, ${disciplineId}, '${date}', '${disciplineName}', '${groupName}')" style="padding: 12px; background: #10b981;">
                📖 Дать домашнее задание
            </button>
        </div>
    `);
}

window.openGradesModal = async function(groupId, disciplineId, date, disciplineName, groupName) {
    const studentsRes = await fetch(`api/get_students_by_group.php?group_id=${groupId}`);
    let students = await studentsRes.json();
    students = Array.isArray(students) ? students : [];
    
    if (!students || !students.length) {
        alert('Нет студентов в группе!');
        return;
    }
    
    const gradesRes = await fetch(`api/get_grades_by_date_discipline.php?group_id=${groupId}&discipline_id=${disciplineId}&date=${date}`);
    let grades = await gradesRes.json();
    const gradesMap = {};
    if (Array.isArray(grades)) {
        grades.forEach(g => { gradesMap[g.student_id] = g; });
    }
    
    let studentsHtml = `
        <h3>📚 ${disciplineName}</h3>
        <p><strong>Группа:</strong> ${groupName}</p>
        <p><strong>Дата:</strong> ${date}</p>
        <table class="data-table" style="margin-top:15px;">
            <thead>
                <tr><th>№</th><th>ФИО студента</th><th>Оценка</th></tr>
            </thead>
            <tbody>
    `;
    
    students.forEach((student, idx) => {
        const grade = gradesMap[student.id];
        const gradeValue = grade ? grade.grade : '';
        
        studentsHtml += `
            <tr>
                <td>${idx+1}</td>
                <td>${student.full_name}</td>
                <td>
                    <select class="grade-select" data-student-id="${student.id}" data-discipline-id="${disciplineId}" data-date="${date}" onchange="saveGradeFromModal(this)">
                        <option value="">—</option>
                        <option value="5" ${gradeValue == 5 ? 'selected' : ''}>5 (Отлично)</option>
                        <option value="4" ${gradeValue == 4 ? 'selected' : ''}>4 (Хорошо)</option>
                        <option value="3" ${gradeValue == 3 ? 'selected' : ''}>3 (Удовл.)</option>
                        <option value="2" ${gradeValue == 2 ? 'selected' : ''}>2 (Неудовл.)</option>
                        <option value="н" ${gradeValue == 'н' ? 'selected' : ''}>н (Нет)</option>
                        <option value="б" ${gradeValue == 'б' ? 'selected' : ''}>б (Болеет)</option>
                        <option value="о" ${gradeValue == 'о' ? 'selected' : ''}>о (Опоздание)</option>
                    </select>
                 </div>
            </tr>
        `;
    });
    
    studentsHtml += `</tbody></td>`;
    showModal(studentsHtml);
}

window.openHomeworkForLesson = async function(groupId, disciplineId, date, disciplineName, groupName) {
    const hwRes = await fetch(`api/get_homework_by_date.php?group_id=${groupId}&discipline_id=${disciplineId}&date=${date}`);
    let existingHomework = await hwRes.json();
    
    showModal(`
        <h3>📝 Домашнее задание</h3>
        <p><strong>Дисциплина:</strong> ${disciplineName}</p>
        <p><strong>Группа:</strong> ${groupName}</p>
        <p><strong>Дата:</strong> ${date}</p>
        <hr>
        <form id="homeworkForm">
            <div class="form-group">
                <label>Название задания</label>
                <input type="text" id="hw_title" class="hw-title" value="${existingHomework.title || ''}" required>
            </div>
            <div class="form-group">
                <label>Описание задания</label>
                <textarea id="hw_description" class="hw-desc" rows="5">${existingHomework.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label>Дедлайн</label>
                <input type="date" id="hw_deadline" class="hw-deadline" value="${existingHomework.deadline || date}">
            </div>
            <button type="submit" class="btn-primary">💾 Сохранить домашнее задание</button>
        </form>
    `);
    
    document.getElementById('homeworkForm').onsubmit = async (e) => {
        e.preventDefault();
        
        const title = document.getElementById('hw_title').value;
        const description = document.getElementById('hw_description').value;
        const deadline = document.getElementById('hw_deadline').value;
        
        if (!title) {
            alert('Введите название задания');
            return;
        }
        
        await fetch('api/save_homework.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                group_id: groupId,
                discipline_id: disciplineId,
                teacher_id: currentUser.id,
                title: title,
                description: description,
                deadline: deadline,
                date: date
            })
        });
        
        alert('Домашнее задание сохранено!');
        closeModal();
        renderTeacherUnifiedSchedule();
    };
}

async function showAdminPanel() {
    const content = document.getElementById('mainContent');
    content.innerHTML = `
        <div class="admin-tabs">
            <button class="tab-btn active" onclick="switchAdminTab('teachers')">👨‍🏫 Преподаватели</button>
            <button class="tab-btn" onclick="switchAdminTab('students')">👨‍🎓 Студенты</button>
            <button class="tab-btn" onclick="switchAdminTab('groups')">🏫 Группы и факультеты</button>
            <button class="tab-btn" onclick="switchAdminTab('disciplines')">📚 Дисциплины</button>
        </div>
        <div id="adminTabContent">Загрузка...</div>
    `;
    await switchAdminTab('teachers');
}

window.switchAdminTab = async function(tab) {
    const container = document.getElementById('adminTabContent');
    if (!container) return;
    
    if (tab === 'teachers') {
        await showTeachersList();
    } else if (tab === 'students') {
        await showStudentsList();
    } else if (tab === 'groups') {
        await showGroupsAndFaculties();
    } else if (tab === 'disciplines') {
        await showDisciplinesList();
    }
    
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.innerText.includes(tab === 'teachers' ? 'Преподаватели' : 
            (tab === 'students' ? 'Студенты' : 
            (tab === 'groups' ? 'Группы' : 'Дисциплины')))) {
            btn.classList.add('active');
        }
    });
};

async function showTeachersList() {
    const container = document.getElementById('adminTabContent');
    container.innerHTML = `
        <div class="filters-bar">
            <button class="btn-primary" onclick="openAddTeacherModal()">➕ Добавить преподавателя</button>
        </div>
        <div id="teachersTable">Загрузка...</div>
    `;
    await loadTeachersList();
}

async function loadTeachersList() {
    try {
        const res = await fetch('api/get_teachers.php');
        const teachers = await res.json();
        
        const table = document.getElementById('teachersTable');
        if (!table) return;
        
        if (!teachers.length) {
            table.innerHTML = '<div class="info">Нет преподавателей</div>';
            return;
        }
        
        table.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr><th>ФИО</th><th>Логин</th><th>Email</th><th>Аудитория</th><th>Действия</th></tr>
                </thead>
                <tbody>
                    ${teachers.map(t => `
                        <tr>
                            <td>${t.full_name || '-'}</td>
                            <td>${t.username || '-'}</td>
                            <td>${t.email || '-'}</td>
                            <td>${t.room && t.room !== '' ? t.room : '—'}</td>
                            <td>
                                <button class="btn-primary" style="padding:5px 10px; margin-right:5px;" onclick="editTeacher(${t.id})">✏️</button>
                                <button class="btn-danger" style="padding:5px 10px;" onclick="deleteTeacher(${t.id})">🗑</button>
                             </div>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch(e) {
        console.error(e);
        document.getElementById('teachersTable').innerHTML = '<div class="error">Ошибка загрузки</div>';
    }
}

window.deleteTeacher = async function(id) {
    if(confirm('Удалить преподавателя?')) {
        await fetch('api/delete_user.php', { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify({ id }) 
        });
        await loadTeachersList();
    }
};

window.editTeacher = async (id) => {
    const res = await fetch(`api/get_user_data.php?id=${id}`);
    const user = (await res.json()).user;
    
    showModal(`
        <h3>✏️ Редактировать преподавателя</h3>
        <form id="editUserForm">
            <input type="hidden" name="id" value="${id}">
            <div class="form-group"><label>ФИО</label><input name="full_name" value="${user.full_name}" required></div>
            <div class="form-group"><label>Логин</label><input name="username" value="${user.username}" required></div>
            <div class="form-group"><label>Email</label><input name="email" value="${user.email || ''}"></div>
            <div class="form-group"><label>Аудитория</label><input name="room" value="${user.room || ''}" placeholder="Например: 301"></div>
            <div class="form-group"><label>Новый пароль</label><input name="password" type="password" placeholder="Введите новый пароль (оставьте пустым, чтобы не менять)"></div>
            <button type="submit" class="btn-primary">Сохранить</button>
        </form>
    `);
    
    document.getElementById('editUserForm').onsubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        if (!data.password) delete data.password;
        
        await fetch('api/update_user.php', { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify(data) 
        });
        closeModal();
        await loadTeachersList();
    };
};

window.openAddTeacherModal = function() {
    showModal(`
        <h3>➕ Добавить преподавателя</h3>
        <form id="addUserForm">
            <div class="form-group"><label>ФИО</label><input name="full_name" required></div>
            <div class="form-group"><label>Логин</label><input name="username" required></div>
            <div class="form-group"><label>Пароль</label><input name="password" type="password" required></div>
            <div class="form-group"><label>Email</label><input name="email" type="email"></div>
            <div class="form-group"><label>Аудитория</label><input name="room" placeholder="Например: 301"></div>
            <input type="hidden" name="role" value="teacher">
            <button type="submit" class="btn-primary">Создать</button>
        </form>
    `);
    
    document.getElementById('addUserForm').onsubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        
        const response = await fetch('api/add_user.php', { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify(data) 
        });
        
        const result = await response.json();
        if (result.success) {
            closeModal();
            await loadTeachersList();
        } else {
            alert('Ошибка при создании преподавателя');
        }
    };
};

async function showStudentsList() {
    const container = document.getElementById('adminTabContent');
    container.innerHTML = `
        <div class="filters-bar">
            <select id="filterGroupStudent">
                <option value="">Все группы</option>
            </select>
            <button class="btn-primary" onclick="openAddStudentModal()">➕ Добавить студента</button>
        </div>
        <div id="studentsTable">Загрузка...</div>
    `;
    
    try {
        const groupsRes = await fetch('api/get_groups.php');
        const groups = await groupsRes.json();
        const select = document.getElementById('filterGroupStudent');
        if (select) {
            groups.forEach(g => {
                const option = document.createElement('option');
                option.value = g.id;
                option.textContent = g.name;
                select.appendChild(option);
            });
            select.addEventListener('change', () => loadStudentsList());
        }
        await loadStudentsList();
    } catch(e) { console.error(e); }
}

async function loadStudentsList() {
    try {
        const groupId = document.getElementById('filterGroupStudent')?.value || '';
        let url = 'api/get_students.php';
        if (groupId) url += `?group_id=${groupId}`;
        
        const res = await fetch(url);
        const users = await res.json();
        const students = users.filter(s => s.role === 'student');
        
        const table = document.getElementById('studentsTable');
        if (!table) return;
        
        if (!students.length) {
            table.innerHTML = '<div class="info">Нет студентов</div>';
            return;
        }
        
        table.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr><th>ФИО</th><th>Логин</th><th>Email</th><th>Группа</th><th>Действия</th></tr>
                </thead>
                <tbody>
                    ${students.map(s => `
                        <tr>
                            <td>${s.full_name || '-'}</td>
                            <td>${s.username || '-'}</td>
                            <td>${s.email || '-'}</td>
                            <td>${s.group_name || '-'}</td>
                            <td>
                                <button class="btn-primary" style="padding:5px 10px; margin-right:5px;" onclick="editStudent(${s.id})">✏️</button>
                                <button class="btn-danger" style="padding:5px 10px;" onclick="deleteStudent(${s.id})">🗑</button>
                             </div>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch(e) {
        console.error(e);
        document.getElementById('studentsTable').innerHTML = '<div class="error">Ошибка загрузки</div>';
    }
}

window.deleteStudent = async function(id) {
    if(confirm('Удалить студента?')) {
        await fetch('api/delete_user.php', { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify({ id }) 
        });
        await loadStudentsList();
    }
};

window.editStudent = async (id) => {
    const res = await fetch(`api/get_user_data.php?id=${id}`);
    const user = (await res.json()).user;
    showModal(`
        <h3>✏️ Редактировать студента</h3>
        <form id="editUserForm">
            <input type="hidden" name="id" value="${id}">
            <div class="form-group"><label>ФИО</label><input name="full_name" value="${user.full_name}" required></div>
            <div class="form-group"><label>Логин</label><input name="username" value="${user.username}" required></div>
            <div class="form-group"><label>Email</label><input name="email" value="${user.email || ''}"></div>
            <div class="form-group"><label>Новый пароль</label><input name="password" type="password" placeholder="Введите новый пароль"></div>
            <button type="submit" class="btn-primary">Сохранить</button>
        </form>
    `);
    document.getElementById('editUserForm').onsubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        if (!data.password) delete data.password;
        await fetch('api/update_user.php', { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify(data) 
        });
        closeModal();
        await loadStudentsList();
    };
};

window.openAddStudentModal = function() {
    fetch('api/get_groups.php').then(r => r.json()).then(groups => {
        showModal(`
            <h3>➕ Добавить студента</h3>
            <form id="addUserForm">
                <div class="form-group"><label>ФИО</label><input name="full_name" required></div>
                <div class="form-group"><label>Логин</label><input name="username" required></div>
                <div class="form-group"><label>Пароль</label><input name="password" type="password" required></div>
                <div class="form-group"><label>Группа</label><select name="group_id">${groups.map(g => `<option value="${g.id}">${g.name}</option>`).join('')}</select></div>
                <div class="form-group"><label>Email</label><input name="email"></div>
                <input type="hidden" name="role" value="student">
                <button type="submit" class="btn-primary">Создать</button>
            </form>
        `);
        document.getElementById('addUserForm').onsubmit = async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData);
            await fetch('api/add_user.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
            closeModal();
            await loadStudentsList();
        };
    });
};

async function showGroupsAndFaculties() {
    const container = document.getElementById('adminTabContent');
    container.innerHTML = `
        <div class="filters-bar">
            <button class="btn-primary" onclick="openAddFacultyModal()">🏛 Добавить факультет</button>
            <button class="btn-primary" onclick="openAddGroupModal()">👥 Добавить группу</button>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
            <div>
                <h3>🏛 Факультеты</h3>
                <table class="data-table">
                    <thead><tr><th>Название</th><th>Действия</th></tr></thead>
                    <tbody id="facultiesTable"></tbody>
                </table>
            </div>
            <div>
                <h3>👥 Группы</h3>
                <table class="data-table">
                    <thead><tr><th>Название</th><th>Факультет</th><th>Куратор</th><th>Действия</th></tr></thead>
                    <tbody id="groupsTable"></tbody>
                </table>
            </div>
        </div>
    `;
    await loadFacultiesTable();
    await loadGroupsTable();
}

async function loadFacultiesTable() {
    try {
        const res = await fetch('api/get_faculties.php');
        const faculties = await res.json();
        const tbody = document.getElementById('facultiesTable');
        if (!tbody) return;
        tbody.innerHTML = faculties.map(f => `
            <tr>
                <td>${f.name}</td>
                <td><button class="btn-danger" onclick="deleteFaculty(${f.id})">🗑 Удалить</button></td>
            </tr>
        `).join('');
    } catch(e) { console.error(e); }
}

async function loadGroupsTable() {
    try {
        const res = await fetch('api/get_groups.php');
        const groups = await res.json();
        const facultiesRes = await fetch('api/get_faculties.php');
        const faculties = await facultiesRes.json();
        const teachersRes = await fetch('api/get_teachers.php');
        const teachers = await teachersRes.json();
        
        const tbody = document.getElementById('groupsTable');
        if (!tbody) return;
        
        tbody.innerHTML = groups.map(g => `
            <tr>
                <td>
                    <input type="text" id="group_name_${g.id}" value="${g.name}" 
                           onblur="updateGroupName(${g.id}, this.value)" style="width:120px;">
                 </div>
                <td>
                    <select id="group_faculty_${g.id}" onchange="updateGroupFaculty(${g.id}, this.value)">
                        ${faculties.map(f => `<option value="${f.id}" ${g.faculty_id == f.id ? 'selected' : ''}>${f.name}</option>`).join('')}
                    </select>
                 </div>
                <td>
                    <select onchange="setCurator(${g.id}, this.value)">
                        <option value="">— Не назначен —</option>
                        ${teachers.map(t => `<option value="${t.id}" ${g.curator_id == t.id ? 'selected' : ''}>${t.full_name}</option>`).join('')}
                    </select>
                 </div>
                <td><button class="btn-danger" onclick="deleteGroup(${g.id})">🗑 Удалить</button></div>
            </tr>
        `).join('');
    } catch(e) { console.error(e); }
}

window.updateGroupName = async function(groupId, newName) {
    await fetch('api/update_group.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: groupId, name: newName })
    });
};

window.updateGroupFaculty = async function(groupId, facultyId) {
    await fetch('api/update_group_faculty.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: groupId, faculty_id: facultyId })
    });
};

window.deleteGroup = async (id) => {
    if(confirm('Удалить группу?')) {
        await fetch('api/delete_group.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
        showGroupsAndFaculties();
    }
};

window.deleteFaculty = async (id) => {
    if(confirm('Удалить факультет?')) {
        await fetch('api/delete_faculty.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
        showGroupsAndFaculties();
    }
};

window.openAddFacultyModal = function() {
    showModal(`<h3>🏛 Добавить факультет</h3><form id="facForm"><div class="form-group"><input name="name" placeholder="Название" required></div><button type="submit" class="btn-primary">Создать</button></form>`);
    document.getElementById('facForm').onsubmit = async (e) => {
        e.preventDefault();
        await fetch('api/add_faculty.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: e.target.name.value }) });
        closeModal();
        showGroupsAndFaculties();
    };
};

window.openAddGroupModal = function() {
    Promise.all([fetch('api/get_faculties.php').then(r => r.json()), fetch('api/get_teachers.php').then(r => r.json())]).then(([faculties, teachers]) => {
        showModal(`
            <h3>👥 Добавить группу</h3>
            <form id="groupForm">
                <div class="form-group"><label>Название</label><input name="name" required></div>
                <div class="form-group"><label>Факультет</label><select name="faculty_id">${faculties.map(f => `<option value="${f.id}">${f.name}</option>`).join('')}</select></div>
                <div class="form-group"><label>Куратор</label><select name="curator_id"><option value="">— Не назначать —</option>${teachers.map(t => `<option value="${t.id}">${t.full_name}</option>`).join('')}</select></div>
                <button type="submit" class="btn-primary">Создать</button>
            </form>
        `);
        document.getElementById('groupForm').onsubmit = async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData);
            await fetch('api/add_group.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
            closeModal();
            showGroupsAndFaculties();
        };
    });
};

window.setCurator = async function(groupId, curatorId) {
    await fetch('api/set_curator.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ group_id: groupId, curator_id: curatorId })
    });
    alert('Куратор назначен!');
};

async function showDisciplinesList() {
    const container = document.getElementById('adminTabContent');
    container.innerHTML = `
        <div class="filters-bar">
            <button class="btn-primary" onclick="openAddDisciplineModal()">📚 Добавить дисциплину</button>
        </div>
        <div id="disciplinesTable">Загрузка...</div>
    `;
    await loadDisciplinesList();
}

async function loadDisciplinesList() {
    try {
        const res = await fetch('api/get_disciplines.php');
        const disciplines = await res.json();
        const teachersRes = await fetch('api/get_teachers.php');
        const teachers = await teachersRes.json();
        
        const container = document.getElementById('disciplinesTable');
        if (!container) return;
        
        container.innerHTML = `
            <table class="data-table">
                <thead><tr><th>Название</th><th>Преподаватели</th><th>Действия</th></tr></thead>
                <tbody>
                    ${disciplines.map(d => `
                        <tr>
                            <td>${d.name}</td>
                            <td>
                                <select onchange="assignTeacherToDiscipline(${d.id}, this.value)">
                                    <option value="">+ Добавить преподавателя</option>
                                    ${teachers.map(t => `<option value="${t.id}">${t.full_name}</option>`).join('')}
                                </select>
                                <div id="teachers_disc_${d.id}"></div>
                             </div>
                            <td><button class="btn-danger" onclick="deleteDiscipline(${d.id})">🗑</button></div>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        for (let d of disciplines) {
            const discTeachers = await fetch(`api/get_discipline_teachers.php?discipline_id=${d.id}`);
            const teachersList = await discTeachers.json();
            const div = document.getElementById(`teachers_disc_${d.id}`);
            if (div) {
                if (teachersList.length) {
                    div.innerHTML = teachersList.map(t => `<span class="teacher-tag">${t.full_name} <button onclick="removeTeacherFromDiscipline(${d.id}, ${t.id})">×</button></span>`).join('');
                } else {
                    div.innerHTML = '<span class="teacher-tag empty">Нет преподавателей</span>';
                }
            }
        }
    } catch(e) { console.error(e); }
}

window.assignTeacherToDiscipline = async function(disciplineId, teacherId) {
    if (!teacherId) return;
    await fetch('api/assign_teacher_discipline.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacher_id: teacherId, discipline_id: disciplineId })
    });
    await loadDisciplinesList();
};

window.removeTeacherFromDiscipline = async (disciplineId, teacherId) => {
    await fetch('api/remove_teacher_discipline.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacher_id: teacherId, discipline_id: disciplineId })
    });
    await loadDisciplinesList();
};

window.deleteDiscipline = async (id) => {
    if(confirm('Удалить дисциплину?')) {
        await fetch('api/delete_discipline.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
        await loadDisciplinesList();
    }
};

window.openAddDisciplineModal = function() {
    showModal(`
        <h3>📚 Добавить дисциплину</h3>
        <form id="disciplineForm">
            <div class="form-group"><label>Название</label><input name="name" required></div>
            <button type="submit" class="btn-primary">Создать</button>
        </form>
    `);
    document.getElementById('disciplineForm').onsubmit = async (e) => {
        e.preventDefault();
        await fetch('api/add_discipline.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: e.target.name.value }) });
        closeModal();
        await loadDisciplinesList();
    };
};

async function showCurriculum() {
    const content = document.getElementById('mainContent');
    content.innerHTML = `
        <div class="filters-bar">
            <select id="curriculumGroupSelect" onchange="loadCurriculum()">
                <option value="">Выберите группу</option>
            </select>
        </div>
        <div id="curriculumContent"></div>
    `;
    
    const groupsRes = await fetch('api/get_groups.php');
    const groups = await groupsRes.json();
    const select = document.getElementById('curriculumGroupSelect');
    if (select) {
        groups.forEach(g => {
            const option = document.createElement('option');
            option.value = g.id;
            option.textContent = g.name;
            select.appendChild(option);
        });
    }
}

window.loadCurriculum = async function() {
    const groupId = document.getElementById('curriculumGroupSelect')?.value;
    if (!groupId) {
        document.getElementById('curriculumContent').innerHTML = '<div class="info">Выберите группу</div>';
        return;
    }
    
    const allDisciplinesRes = await fetch('api/get_disciplines.php');
    const allDisciplines = await allDisciplinesRes.json();
    
    const groupDisciplinesRes = await fetch(`api/get_group_disciplines.php?group_id=${groupId}`);
    let groupDisciplines = await groupDisciplinesRes.json();
    const groupDisciplineIds = groupDisciplines.map(d => d.id);
    
    const container = document.getElementById('curriculumContent');
    container.innerHTML = `
        <h3>📚 Учебная программа группы</h3>
        <div style="display: flex; gap: 20px; flex-wrap: wrap;">
            <div style="flex:1; background:white; border-radius:12px; padding:20px;">
                <h4>📖 Доступные дисциплины</h4>
                <div class="disciplines-list">
                    ${allDisciplines.filter(d => !groupDisciplineIds.includes(d.id)).map(d => `
                        <div class="discipline-item">
                            ${d.name} 
                            <button class="btn-primary" onclick="addDisciplineToGroup(${groupId}, ${d.id})">➕ Прикрепить</button>
                        </div>
                    `).join('') || '<p>Нет доступных дисциплин</p>'}
                </div>
            </div>
            <div style="flex:1; background:white; border-radius:12px; padding:20px;">
                <h4>✅ Прикрепленные дисциплины</h4>
                <div class="disciplines-list">
                    ${groupDisciplines.map(d => `
                        <div class="discipline-item">
                            ${d.name} 
                            <button class="btn-danger" onclick="removeDisciplineFromGroup(${groupId}, ${d.id})">🗑 Открепить</button>
                        </div>
                    `).join('') || '<p>Нет прикрепленных дисциплин</p>'}
                </div>
            </div>
        </div>
    `;
};

window.addDisciplineToGroup = async function(groupId, disciplineId) {
    await fetch('api/add_group_discipline.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ group_id: groupId, discipline_id: disciplineId })
    });
    await loadCurriculum();
};

window.removeDisciplineFromGroup = async function(groupId, disciplineId) {
    await fetch('api/remove_group_discipline.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ group_id: groupId, discipline_id: disciplineId })
    });
    await loadCurriculum();
};

async function showScheduleCalendar() {
    const content = document.getElementById('mainContent');
    content.innerHTML = `
        <div class="filters-bar">
            <select id="scheduleGroupSelect" onchange="renderScheduleCalendar()">
                <option value="">Выберите группу</option>
            </select>
        </div>
        <div id="scheduleControls">
            <button class="btn-secondary" onclick="changeWeek(-1)">◀ Предыдущая неделя</button>
            <span id="weekRange" style="margin:0 20px; font-weight:bold;"></span>
            <button class="btn-secondary" onclick="changeWeek(1)">Следующая неделя ▶</button>
        </div>
        <div id="scheduleCalendar"></div>
    `;
    
    const groupsRes = await fetch('api/get_groups.php');
    const groups = await groupsRes.json();
    const groupSelect = document.getElementById('scheduleGroupSelect');
    if (groupSelect) {
        groups.forEach(g => {
            const option = document.createElement('option');
            option.value = g.id;
            option.textContent = g.name;
            groupSelect.appendChild(option);
        });
        groupSelect.addEventListener('change', () => {
            currentWeekOffset = 0;
            renderScheduleCalendar();
        });
    }
    await renderScheduleCalendar();
}

window.changeWeek = function(delta) {
    currentWeekOffset += delta;
    renderScheduleCalendar();
};

async function getGroupDisciplinesWithTeachers(groupId) {
    const groupDisciplinesRes = await fetch(`api/get_group_disciplines.php?group_id=${groupId}`);
    let groupDisciplines = await groupDisciplinesRes.json();
    
    if (!groupDisciplines.length) {
        return [];
    }
    
    const teachersRes = await fetch('api/get_teachers.php');
    const teachers = await teachersRes.json();
    
    const teacherDisciplinesRes = await fetch('api/get_all_teacher_disciplines.php');
    const teacherDisciplines = await teacherDisciplinesRes.json();
    
    const disciplineTeacherMap = {};
    teacherDisciplines.forEach(td => {
        const teacher = teachers.find(t => t.id == td.teacher_id);
        if (teacher) {
            disciplineTeacherMap[td.discipline_id] = {
                teacher_id: teacher.id,
                teacher_name: teacher.full_name,
                room: teacher.room || ''
            };
        }
    });
    
    return groupDisciplines.map(d => ({
        ...d,
        teacher_id: disciplineTeacherMap[d.id]?.teacher_id || null,
        teacher_name: disciplineTeacherMap[d.id]?.teacher_name || null,
        room: disciplineTeacherMap[d.id]?.room || ''
    }));
}

async function getTeachersOptions() {
    const res = await fetch('api/get_teachers.php');
    const teachers = await res.json();
    return teachers.map(t => `<option value="${t.id}">${t.full_name} (${t.room || 'ауд. ?'})</option>`).join('');
}

window.renderScheduleCalendar = async function() {
    const groupId = document.getElementById('scheduleGroupSelect')?.value;
    if (!groupId) {
        const calendarDiv = document.getElementById('scheduleCalendar');
        if (calendarDiv) calendarDiv.innerHTML = '<div class="info">Выберите группу</div>';
        return;
    }
    
    const res = await fetch(`api/get_schedule.php?group_id=${groupId}`);
    const schedule = await res.json();
    
    const groupDisciplinesRes = await fetch(`api/get_group_disciplines.php?group_id=${groupId}`);
    const groupDisciplines = await groupDisciplinesRes.json();
    const hasDisciplines = groupDisciplines.length > 0;
    
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1 + (currentWeekOffset * 7));
    startOfWeek.setHours(0, 0, 0, 0);
    
    const weekDays = [];
    const weekDates = [];
    for (let i = 0; i < 6; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        weekDays.push(date);
        weekDates.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`);
    }
    
    const weekRange = `${weekDays[0].toLocaleDateString('ru-RU')} - ${weekDays[5].toLocaleDateString('ru-RU')}`;
    const weekSpan = document.getElementById('weekRange');
    if (weekSpan) weekSpan.innerText = weekRange;
    
    const lessonTimes = ['09:00 - 10:30', '10:40 - 12:10', '12:20 - 13:50', '14:00 - 15:30', '15:40 - 17:10'];
    const dayNames = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
    
    const replacementsByDate = {};
    for (let date of weekDates) {
        const replacementsRes = await fetch(`api/get_replacements.php?group_id=${groupId}&date=${date}`);
        replacementsByDate[date] = await replacementsRes.json();
    }
    
    let html = '<div style="overflow-x:auto;"><table class="schedule-table">';
    html += '<thead><tr><th>Время / День</th>';
    for (let i = 0; i < 6; i++) {
        html += `<th>${dayNames[i]}<br><small>${weekDays[i].toLocaleDateString('ru-RU')}</small></th>`;
    }
    html += '</tr></thead><tbody>';
    
    for (let lesson = 1; lesson <= 5; lesson++) {
        html += `<tr>
            <td class="time-cell"><strong>${lesson} пара</strong><br>${lessonTimes[lesson-1]}</div>`;
        for (let day = 1; day <= 6; day++) {
            const currentDate = weekDates[day-1];
            const replacements = replacementsByDate[currentDate] || {};
            const replacement = replacements[`${day}_${lesson}`];
            
            let item = schedule.find(s => s.day_of_week == day && s.lesson_number == lesson);
            
            if (replacement) {
                item = {
                    discipline_name: replacement.discipline_name,
                    teacher_name: replacement.teacher_name,
                    room: replacement.room,
                    is_replacement: true
                };
            }
            
            if (item) {
                const replacementBadge = item.is_replacement ? '<span class="replacement-badge">ЗАМЕНА</span>' : '';
                html += `<td class="schedule-cell" onclick="openCellActions(${groupId}, ${day}, ${lesson}, '${currentDate}')" style="cursor:pointer;">
                    <strong>${item.discipline_name}${replacementBadge}</strong><br>
                    ${item.teacher_name}<br>
                    <span class="room">📍 ${item.room || '—'}</span>
                  </div>`;
            } else {
                html += `<td class="schedule-cell empty" onclick="openCellActions(${groupId}, ${day}, ${lesson}, '${currentDate}')" style="cursor:pointer;">
                    ${hasDisciplines ? '➕ Добавить' : '⚠️ Нет дисциплин'}
                  </div>`;
            }
        }
        html += '</tr>';
    }
    html += '</tbody></table></div>';
    
    if (!hasDisciplines) {
        html += '<div class="info" style="margin-top:20px; text-align:center;">⚠️ У этой группы нет привязанных дисциплин. Перейдите во вкладку "Учебная программа" и привяжите дисциплины.</div>';
    }
    
    const calendarDiv = document.getElementById('scheduleCalendar');
    if (calendarDiv) calendarDiv.innerHTML = html;
};

window.openCellActions = async function(groupId, day, lesson, currentDate) {
    const scheduleRes = await fetch(`api/get_schedule.php?group_id=${groupId}`);
    const schedule = await scheduleRes.json();
    const existing = schedule.find(s => s.day_of_week == day && s.lesson_number == lesson);
    
    const replacementsRes = await fetch(`api/get_replacements.php?group_id=${groupId}&date=${currentDate}`);
    const replacements = await replacementsRes.json();
    const existingReplacement = replacements[`${day}_${lesson}`];
    
    const days = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
    const lessonNames = ['1 пара (09:00-10:30)', '2 пара (10:40-12:10)', '3 пара (12:20-13:50)', '4 пара (14:00-15:30)', '5 пара (15:40-17:10)'];
    
    const groupDisciplines = await getGroupDisciplinesWithTeachers(groupId);
    const teachersRes = await fetch('api/get_teachers.php');
    const teachers = await teachersRes.json();
    const teachersArray = Array.isArray(teachers) ? teachers : [];
    
    let disciplineOptions = '<option value="">— Выберите дисциплину —</option>';
    if (groupDisciplines.length > 0) {
        disciplineOptions += groupDisciplines.map(d => {
            let info = '';
            if (d.teacher_name) info = ` (👨‍🏫 ${d.teacher_name})`;
            return `<option value="${d.id}" data-teacher-id="${d.teacher_id || ''}" data-room="${d.room || ''}">${d.name}${info}</option>`;
        }).join('');
    } else {
        disciplineOptions = '<option value="" disabled>⚠️ Нет привязанных дисциплин (сначала привяжите в Учебной программе)</option>';
    }
    
    let currentInfo = '';
    
    if (existingReplacement) {
        currentInfo = `
            <div style="background:#fff3e0; padding:12px; border-radius:8px; margin-bottom:15px;">
                <strong>🔄 Текущая ЗАМЕНА:</strong><br>
                📚 ${existingReplacement.discipline_name}<br>
                👨‍🏫 ${existingReplacement.teacher_name}<br>
                📍 ${existingReplacement.room || '—'}<br>
                📝 Причина: ${existingReplacement.reason || 'не указана'}<br>
                <span style="color:#ff9800;">⚠️ Это замена только на ${currentDate}</span>
            </div>
        `;
    } 
    else if (existing) {
        currentInfo = `
            <div style="background:#e8f0fe; padding:12px; border-radius:8px; margin-bottom:15px;">
                <strong>📖 Текущее занятие (постоянное):</strong><br>
                📚 ${existing.discipline_name}<br>
                👨‍🏫 ${existing.teacher_name}<br>
                📍 ${existing.room || '—'}
            </div>
        `;
    }
    else {
        currentInfo = `
            <div style="background:#f0f0f0; padding:12px; border-radius:8px; margin-bottom:15px;">
                <strong>⚠️ В этом месте нет пары</strong><br>
                Вы можете добавить новое занятие
            </div>
        `;
    }
    
    let actionButtons = '';
    
    if (existing || existingReplacement) {
        actionButtons = `
            <div style="display: flex; gap: 10px; margin-bottom: 20px;">
                <button type="button" class="btn-primary" onclick="openReplacementForm(${groupId}, ${day}, ${lesson}, '${currentDate}', ${JSON.stringify(existing || existingReplacement).replace(/"/g, '&quot;')})" style="flex:1; background:#ff9800;">🔄 Замена на эту дату</button>
                <button type="button" class="btn-danger" onclick="deleteScheduleCell(${groupId}, ${day}, ${lesson}, '${currentDate}')" style="flex:1;">🗑 Удалить пару</button>
            </div>
        `;
    } else {
        actionButtons = `
            <div style="display: flex; gap: 10px; margin-bottom: 20px;">
                <button type="button" class="btn-primary" onclick="openAddScheduleForm(${groupId}, ${day}, ${lesson})" style="flex:1;">➕ Добавить пару (постоянно)</button>
            </div>
        `;
    }
    
    showModal(`
        <h3>📅 ${days[day-1]}, ${lessonNames[lesson-1]}</h3>
        <h4>📆 Дата: ${currentDate}</h4>
        ${currentInfo}
        <hr>
        ${actionButtons}
    `);
};

window.openReplacementForm = async function(groupId, day, lesson, currentDate, existingItem) {
    const groupDisciplines = await getGroupDisciplinesWithTeachers(groupId);
    const teachersRes = await fetch('api/get_teachers.php');
    const teachers = await teachersRes.json();
    const teachersArray = Array.isArray(teachers) ? teachers : [];
    
    let disciplineOptions = '<option value="">— Выберите дисциплину для замены —</option>';
    if (groupDisciplines.length > 0) {
        disciplineOptions += groupDisciplines.map(d => {
            let info = '';
            if (d.teacher_name) info = ` (👨‍🏫 ${d.teacher_name})`;
            return `<option value="${d.id}" data-teacher-id="${d.teacher_id || ''}" data-room="${d.room || ''}">${d.name}${info}</option>`;
        }).join('');
    }
    
    showModal(`
        <h3>🔄 Замена занятия</h3>
        <p><strong>Дата:</strong> ${currentDate}</p>
        <p><strong>День:</strong> ${['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'][day-1]}, ${lesson} пара</p>
        <hr>
        <form id="replacementForm">
            <div class="form-group">
                <label>Выберите дисциплину для замены</label>
                <select id="replacement_discipline" onchange="autoFillReplacementFields()" required>
                    ${disciplineOptions}
                </select>
            </div>
            <div class="form-group">
                <label>Преподаватель</label>
                <select id="replacement_teacher" required>
                    <option value="">— Выберите преподавателя —</option>
                    ${teachersArray.map(t => `<option value="${t.id}">${t.full_name} (${t.room || 'ауд. ?'})</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Аудитория</label>
                <input type="text" id="replacement_room" placeholder="Номер аудитории">
            </div>
            <div class="form-group">
                <label>Причина замены</label>
                <textarea id="replacement_reason" rows="2" placeholder="Например: преподаватель заболел, конференция и т.д."></textarea>
            </div>
            <button type="submit" class="btn-primary">✅ Установить замену</button>
        </form>
    `);
    
    document.getElementById('replacementForm').onsubmit = async (e) => {
        e.preventDefault();
        
        const disciplineId = document.getElementById('replacement_discipline').value;
        const teacherId = document.getElementById('replacement_teacher').value;
        const room = document.getElementById('replacement_room').value;
        const reason = document.getElementById('replacement_reason').value;
        
        if (!disciplineId || !teacherId) {
            alert('Выберите дисциплину и преподавателя');
            return;
        }
        
        await fetch('api/delete_replacement.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                group_id: groupId,
                day_of_week: day,
                lesson_number: lesson,
                replacement_date: currentDate
            })
        });
        
        const response = await fetch('api/add_replacement.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                group_id: groupId,
                day_of_week: day,
                lesson_number: lesson,
                replacement_date: currentDate,
                discipline_id: disciplineId,
                teacher_id: teacherId,
                room: room,
                reason: reason
            })
        });
        
        const result = await response.json();
        if (result.success) {
            alert('Замена успешно установлена!');
            closeModal();
            renderScheduleCalendar();
        } else {
            alert('Ошибка при установке замены');
        }
    };
};

window.openAddScheduleForm = async function(groupId, day, lesson) {
    const groupDisciplines = await getGroupDisciplinesWithTeachers(groupId);
    const teachersRes = await fetch('api/get_teachers.php');
    const teachers = await teachersRes.json();
    const teachersArray = Array.isArray(teachers) ? teachers : [];
    
    let disciplineOptions = '<option value="">— Выберите дисциплину —</option>';
    if (groupDisciplines.length > 0) {
        disciplineOptions += groupDisciplines.map(d => {
            let info = '';
            if (d.teacher_name) info = ` (👨‍🏫 ${d.teacher_name})`;
            return `<option value="${d.id}" data-teacher-id="${d.teacher_id || ''}" data-room="${d.room || ''}">${d.name}${info}</option>`;
        }).join('');
    } else {
        disciplineOptions = '<option value="" disabled>⚠️ Нет привязанных дисциплин</option>';
    }
    
    showModal(`
        <h3>➕ Добавление новой пары</h3>
        <p><strong>День:</strong> ${['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'][day-1]}, ${lesson} пара</p>
        <hr>
        <form id="addScheduleForm">
            <div class="form-group">
                <label>Дисциплина</label>
                <select id="new_discipline" onchange="autoFillNewScheduleFields()" required>
                    ${disciplineOptions}
                </select>
            </div>
            <div class="form-group">
                <label>Преподаватель</label>
                <select id="new_teacher" required>
                    <option value="">— Выберите преподавателя —</option>
                    ${teachersArray.map(t => `<option value="${t.id}">${t.full_name} (${t.room || 'ауд. ?'})</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Аудитория</label>
                <input type="text" id="new_room" placeholder="Номер аудитории">
            </div>
            <button type="submit" class="btn-primary">💾 Сохранить пару</button>
        </form>
    `);
    
    document.getElementById('addScheduleForm').onsubmit = async (e) => {
        e.preventDefault();
        
        const disciplineId = document.getElementById('new_discipline').value;
        const teacherId = document.getElementById('new_teacher').value;
        const room = document.getElementById('new_room').value;
        
        if (!disciplineId || !teacherId) {
            alert('Выберите дисциплину и преподавателя');
            return;
        }
        
        await fetch('api/set_schedule_cell.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                group_id: groupId,
                discipline_id: disciplineId,
                teacher_id: teacherId,
                room: room,
                day_of_week: day,
                lesson_number: lesson
            })
        });
        
        alert('Пара успешно добавлена!');
        closeModal();
        renderScheduleCalendar();
    };
};

window.deleteScheduleCell = async function(groupId, day, lesson, currentDate) {
    if (!confirm('Удалить эту пару? ВНИМАНИЕ: Если это замена, она будет отменена. Если это постоянная пара, она будет удалена из расписания.')) return;
    
    const replacementsRes = await fetch(`api/get_replacements.php?group_id=${groupId}&date=${currentDate}`);
    const replacements = await replacementsRes.json();
    const existingReplacement = replacements[`${day}_${lesson}`];
    
    if (existingReplacement) {
        await fetch('api/delete_replacement.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                group_id: groupId,
                day_of_week: day,
                lesson_number: lesson,
                replacement_date: currentDate
            })
        });
        alert('Замена отменена');
    } else {
        await fetch('api/delete_schedule_cell.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                group_id: groupId,
                day_of_week: day,
                lesson_number: lesson
            })
        });
        alert('Пара удалена из расписания');
    }
    
    closeModal();
    renderScheduleCalendar();
};

window.autoFillNewScheduleFields = function() {
    const select = document.getElementById('new_discipline');
    const selectedOption = select.options[select.selectedIndex];
    const teacherId = selectedOption.getAttribute('data-teacher-id');
    const room = selectedOption.getAttribute('data-room');
    
    if (teacherId && teacherId !== '') {
        const teacherSelect = document.getElementById('new_teacher');
        if (teacherSelect) teacherSelect.value = teacherId;
    }
    if (room && room !== '') {
        const roomInput = document.getElementById('new_room');
        if (roomInput) roomInput.value = room;
    }
};

window.cancelReplacement = async function(groupId, day, lesson, currentDate) {
    if (!confirm('Отменить замену? Вернется обычное расписание.')) return;
    
    await fetch('api/delete_replacement.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            group_id: groupId,
            day_of_week: day,
            lesson_number: lesson,
            replacement_date: currentDate
        })
    });
    closeModal();
    renderScheduleCalendar();
};

window.autoFillReplacementFields = function() {
    const select = document.getElementById('replacement_discipline');
    const selectedOption = select.options[select.selectedIndex];
    const teacherId = selectedOption.getAttribute('data-teacher-id');
    const room = selectedOption.getAttribute('data-room');
    
    if (teacherId && teacherId !== '') {
        const teacherSelect = document.getElementById('replacement_teacher');
        if (teacherSelect) teacherSelect.value = teacherId;
    }
    if (room && room !== '') {
        const roomInput = document.getElementById('replacement_room');
        if (roomInput) roomInput.value = room;
    }
};

async function showMessages() {
    const content = document.getElementById('mainContent');
    content.innerHTML = `
        <div style="display:grid; grid-template-columns: 1fr 2fr; gap:24px;">
            <div class="stat-card">
                <h3>📨 Новое сообщение</h3>
                <form id="sendMessageForm">
                    <div class="form-group"><label>Кому</label><select name="to_user_id" required id="messageToUser"></select></div>
                    <div class="form-group"><label>Тема</label><input name="subject" required></div>
                    <div class="form-group"><label>Сообщение</label><textarea name="message" required rows="5"></textarea></div>
                    <button type="submit" class="btn-primary">📤 Отправить</button>
                </form>
            </div>
            <div class="stat-card"><h3>📥 Входящие</h3><div id="messagesList"></div></div>
        </div>
    `;
    const usersRes = await fetch('api/get_all_users.php');
    const users = await usersRes.json();
    const select = document.getElementById('messageToUser');
    if (select) {
        users.forEach(u => { if (u.id != currentUser.id) select.appendChild(new Option(`${u.full_name} (${getRoleName(u.role)})`, u.id)); });
    }
    document.getElementById('sendMessageForm').onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const data = Object.fromEntries(fd);
        data.from_user_id = currentUser.id;
        await fetch('api/send_message.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        alert('Отправлено!');
        e.target.reset();
        await loadMessages();
    };
    await loadMessages();
}

async function loadMessages() {
    const res = await fetch(`api/get_messages.php?user_id=${currentUser.id}`);
    const messages = await res.json();
    const container = document.getElementById('messagesList');
    if (!container) return;
    if (!messages.length) { container.innerHTML = '<div class="info">Нет сообщений</div>'; return; }
    container.innerHTML = messages.map(m => `<div class="message-item" style="${!m.is_read ? 'background:#e8f0fe' : ''}"><strong>От:</strong> ${m.from_user_name}<br><strong>Тема:</strong> ${m.subject}<br><p>${m.message}</p><small>${m.created_at}</small></div>`).join('');
}

async function showStudentGrades() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="loading">Загрузка оценок...</div>';

    try {
        const gradesRes = await fetch(`api/get_student_all_grades.php?student_id=${currentUser.id}`);
        let grades = await gradesRes.json();
        grades = Array.isArray(grades) ? grades : [];

        const disciplinesRes = await fetch(`api/get_student_disciplines.php?student_id=${currentUser.id}`);
        let disciplines = await disciplinesRes.json();
        disciplines = Array.isArray(disciplines) ? disciplines : [];

        if (disciplines.length === 0) {
            content.innerHTML = '<div class="info">У вас нет дисциплин. Обратитесь к администратору.</div>';
            return;
        }

        let allDates = new Set();
        grades.forEach(g => { allDates.add(g.date); });
        let sortedDates = Array.from(allDates).sort().reverse();

        let formattedDates = sortedDates.map(date => {
            let parts = date.split('-');
            return `${parts[2]}.${parts[1]}.${parts[0].slice(-2)}`;
        });

        const gradesMap = {};
        grades.forEach(g => {
            if (!gradesMap[g.date]) gradesMap[g.date] = {};
            gradesMap[g.date][g.discipline_id] = g.grade;
        });

        const disciplineAvg = {};
        disciplines.forEach(d => {
            let sum = 0, count = 0;
            const discGrades = grades.filter(g => g.discipline_id == d.id);
            discGrades.forEach(g => {
                const gradeNum = parseInt(g.grade);
                if (!isNaN(gradeNum) && gradeNum >= 2 && gradeNum <= 5) {
                    sum += gradeNum;
                    count++;
                }
            });
            disciplineAvg[d.id] = count > 0 ? (sum / count).toFixed(2) : '—';
        });

        const dateAvg = {};
        sortedDates.forEach(date => {
            let sum = 0, count = 0;
            disciplines.forEach(d => {
                const grade = gradesMap[date]?.[d.id];
                const gradeNum = parseInt(grade);
                if (!isNaN(gradeNum) && gradeNum >= 2 && gradeNum <= 5) {
                    sum += gradeNum;
                    count++;
                }
            });
            dateAvg[date] = count > 0 ? (sum / count).toFixed(2) : '—';
        });

        let totalSum = 0, totalCount = 0;
        grades.forEach(g => {
            const gradeNum = parseInt(g.grade);
            if (!isNaN(gradeNum) && gradeNum >= 2 && gradeNum <= 5) {
                totalSum += gradeNum;
                totalCount++;
            }
        });
        const totalAvg = totalCount > 0 ? (totalSum / totalCount).toFixed(2) : '—';

        let html = `
    <h2>📖 Мои оценки</h2>
    <div style="overflow-x:auto;">
        <table class="data-table student-grades-horizontal">
            <thead>
                <tr>
                    <th class="col-discipline">📚 Дисциплина</th>
                    ${formattedDates.map(date => `
                        <th class="col-date-header">${date}</th>
                    `).join('')}
                    <th class="col-avg-header">📊 Ср. балл</th>
                </tr>
            </thead>
            <tbody>
`;

disciplines.forEach(d => {
    html += `
        <tr>
            <td class="col-discipline">
                <strong>${d.name}</strong>
            </td>
    `;

    sortedDates.forEach(date => {
        const grade = gradesMap[date]?.[d.id] || '—';

        let gradeClass = '';
        if (grade == 5) gradeClass = 'grade-5';
        else if (grade == 4) gradeClass = 'grade-4';
        else if (grade == 3) gradeClass = 'grade-3';
        else if (grade == 2) gradeClass = 'grade-2';

        html += `
            <td class="${gradeClass}">
                ${grade}
            </td>
        `;
    });

    html += `
        <td class="col-avg-header avg-cell">
            <strong>${disciplineAvg[d.id]}</strong>
        </td>
    </tr>
    `;
});





content.innerHTML = html;
    } catch(e) {
        console.error('Ошибка загрузки оценок:', e);
        content.innerHTML = `<div class="error">Ошибка: ${e.message}</div>`;
    }
}


async function showStudentSchedule() {
    const content = document.getElementById('mainContent');
    content.innerHTML = `
        <h2>📅 Расписание</h2>
        <div style="margin-bottom:15px;">
            <button class="btn-secondary" onclick="changeStudentWeek(-1)">◀ Предыдущая неделя</button>
            <span id="studentWeekRange" style="margin:0 20px; font-weight:bold;"></span>
            <button class="btn-secondary" onclick="changeStudentWeek(1)">Следующая неделя ▶</button>
        </div>
        <div id="studentScheduleTable">Загрузка...</div>
    `;
    await renderStudentSchedule();
}

window.changeStudentWeek = async function(delta) {
    studentScheduleOffset += delta;
    await renderStudentSchedule();
};

async function renderStudentSchedule() {
    const groupId = currentUser.group_id;
    if (!groupId) {
        document.getElementById('studentScheduleTable').innerHTML = '<div class="info">Вы не привязаны к группе</div>';
        return;
    }
    
    document.getElementById('studentScheduleTable').innerHTML = 'Загрузка...';
    
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1 + (studentScheduleOffset * 7));
    startOfWeek.setHours(0, 0, 0, 0);
    
    const weekDays = [];
    const weekDates = [];
    for (let i = 0; i < 6; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        weekDays.push(date);
        weekDates.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`);
    }
    
    document.getElementById('studentWeekRange').innerText = `${weekDays[0].toLocaleDateString('ru-RU')} - ${weekDays[5].toLocaleDateString('ru-RU')}`;
    
    const scheduleRes = await fetch(`api/get_schedule.php?group_id=${groupId}`);
    let schedule = await scheduleRes.json();
    schedule = Array.isArray(schedule) ? schedule : [];
    
    const replacementsByDate = {};
    for (let date of weekDates) {
        const replacementsRes = await fetch(`api/get_replacements.php?group_id=${groupId}&date=${date}`);
        const replacements = await replacementsRes.json();
        replacementsByDate[date] = replacements;
    }
    
    const lessonTimes = ['09:00 - 10:30', '10:40 - 12:10', '12:20 - 13:50', '14:00 - 15:30', '15:40 - 17:10'];
    const dayNames = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
    
    let html = '<div style="overflow-x:auto;"><table class="schedule-table-vertical">';
    html += '<thead><tr><th>Время / День</th>';
    for (let i = 0; i < 6; i++) {
        html += `<th>${dayNames[i]}<br><small>${weekDays[i].toLocaleDateString('ru-RU', {day:'numeric', month:'numeric'})}</small></th>`;
    }
    html += '<tr></thead><tbody>';
    
    for (let lesson = 1; lesson <= 5; lesson++) {
        html += `<tr>`;
        html += `<td class="time-cell-vertical"><strong>${lesson} пара</strong><br>${lessonTimes[lesson-1]}</div>`;
        for (let day = 1; day <= 6; day++) {
            const currentDate = weekDates[day-1];
            const replacements = replacementsByDate[currentDate] || {};
            const replacement = replacements[`${day}_${lesson}`];
            const item = schedule.find(s => s.day_of_week == day && s.lesson_number == lesson);
            
            if (replacement) {
                html += `<td class="schedule-cell-vertical">
                    <strong>${replacement.discipline_name} (ЗАМЕНА)</strong><br>
                    ${replacement.teacher_name}<br>
                    <span class="room">📍 ${replacement.room || '—'}</span>
                 </div>`;
            } else if (item) {
                html += `<td class="schedule-cell-vertical">
                    <strong>${item.discipline_name}</strong><br>
                    ${item.teacher_name}<br>
                    <span class="room">📍 ${item.room || '—'}</span>
                 </div>`;
            } else {
                html += `<td class="schedule-cell-vertical empty">—</div>`;
            }
        }
        html += `</tr>`;
    }
    html += '</tbody></table></div>';
    
    document.getElementById('studentScheduleTable').innerHTML = html;
}
async function showStudentHomeworks() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="loading">Загрузка домашних заданий...</div>';
    
    const groupId = currentUser.group_id;
    if (!groupId) {
        content.innerHTML = '<div class="info">Вы не привязаны к группе</div>';
        return;
    }
    
    const scheduleRes = await fetch(`api/get_schedule.php?group_id=${groupId}`);
    let schedule = await scheduleRes.json();
    schedule = Array.isArray(schedule) ? schedule : [];
    
    const uniqueLessons = [];
    const lessonMap = new Map();
    for (let item of schedule) {
        const key = `${item.discipline_id}`;
        if (!lessonMap.has(key)) {
            lessonMap.set(key, {
                discipline_id: item.discipline_id,
                discipline_name: item.discipline_name,
                group_id: groupId
            });
            uniqueLessons.push({
                discipline_id: item.discipline_id,
                discipline_name: item.discipline_name,
                group_id: groupId
            });
        }
    }
    
    if (uniqueLessons.length === 0) {
        content.innerHTML = '<div class="info">Нет домашних заданий</div>';
        return;
    }
    
    let html = `
        <h2>📚 Домашние задания</h2>
        <div style="display: flex; flex-direction: column; gap: 15px;">
    `;
    
    for (let lesson of uniqueLessons) {
        const hwRes = await fetch(`api/get_student_homeworks_by_discipline.php?group_id=${groupId}&discipline_id=${lesson.discipline_id}`);
        let homeworks = await hwRes.json();
        homeworks = Array.isArray(homeworks) ? homeworks : [];
        
        if (homeworks.length === 0) continue;
        
        html += `
            <div class="stat-card" style="cursor: pointer;" onclick="toggleHomework(this)">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong>📖 ${lesson.discipline_name}</strong>
                        <span style="color: #666; margin-left: 10px; font-size: 12px;">${homeworks.length} заданий</span>
                    </div>
                    <span style="font-size: 20px;">▼</span>
                </div>
                <div class="homework-list" style="display: none; margin-top: 15px; padding-top: 10px; border-top: 1px solid #eee;">
        `;
        
        for (let hw of homeworks) {
            html += `
                <div style="margin-bottom: 15px; padding: 10px; background: #f8f9fa; border-radius: 8px;">
                    <div><strong>📌 ${hw.title}</strong></div>
                    <div style="font-size: 12px; color: #888; margin: 5px 0;">📅 Дата выдачи: ${hw.homework_date || hw.date}</div>
                    <div style="font-size: 12px; color: #888;">⏰ Дедлайн: ${hw.deadline}</div>
                    <div style="margin-top: 8px; padding: 8px; background: white; border-radius: 6px;">
                        ${hw.description || 'Нет описания'}
                    </div>
                </div>
            `;
        }
        
        html += `
                </div>
            </div>
        `;
    }
    
    html += `</div>`;
    
    if (html === `<h2>📚 Домашние задания</h2><div style="display: flex; flex-direction: column; gap: 15px;"></div>`) {
        content.innerHTML = '<div class="info">Нет домашних заданий</div>';
    } else {
        content.innerHTML = html;
    }
}

window.toggleHomework = function(element) {
    const list = element.querySelector('.homework-list');
    const arrow = element.querySelector('span:last-child');
    if (list.style.display === 'none') {
        list.style.display = 'block';
        arrow.innerHTML = '▲';
    } else {
        list.style.display = 'none';
        arrow.innerHTML = '▼';
    }
};
async function showStudentRating() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div class="loading">Загрузка рейтинга...</div>';
    
    const groupId = currentUser.group_id;
    if (!groupId) {
        content.innerHTML = '<div class="info">Вы не привязаны к группе</div>';
        return;
    }
    
    const groupsRes = await fetch('api/get_groups.php');
    let groups = await groupsRes.json();
    groups = Array.isArray(groups) ? groups : [];
    const group = groups.find(g => g.id == groupId);
    const groupName = group ? group.name : 'Ваша группа';
    
    const ratingRes = await fetch(`api/get_rating.php?group_id=${groupId}`);
    let students = await ratingRes.json();
    students = Array.isArray(students) ? students : [];
    
    if (students.length === 0) {
        content.innerHTML = '<div class="info">Нет данных для рейтинга</div>';
        return;
    }
    
    let html = `
        <h2>🏆 Рейтинг студентов</h2>
        <h3 style="margin-bottom: 20px; color: #667eea;">Группа: ${groupName}</h3>
        <div style="overflow-x:auto;">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Место</th>
                        <th>Студент</th>
                        <th>Средний балл</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    students.forEach((student, idx) => {
        let medal = '';
        let medalColor = '';
        if (idx === 0) {
            medal = '🥇';
            medalColor = '#ffd700';
        } else if (idx === 1) {
            medal = '🥈';
            medalColor = '#c0c0c0';
        } else if (idx === 2) {
            medal = '🥉';
            medalColor = '#cd7f32';
        }
        
        const isCurrentUser = student.id == currentUser.id;
        const rowStyle = isCurrentUser ? 'background-color: #e8f0fe; font-weight: bold;' : '';
        
        html += `
            <tr style="${rowStyle}">
                <td style="text-align: center;">
                    <strong>${idx + 1}</strong> ${medal ? `<span style="font-size: 18px;">${medal}</span>` : ''}
                </td>
                <td>${student.full_name} ${isCurrentUser ? '<span style="color:#667eea;"> (Вы)</span>' : ''}</td>
                <td><strong>${student.avg_grade || '—'}</strong></td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
        </div>
    `;
    
    content.innerHTML = html;
}

function showModal(html) {
    let modal = document.getElementById('globalModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'globalModal';
        modal.className = 'modal';
        modal.innerHTML = `<div class="modal-content"><span onclick="closeModal()" style="float:right; cursor:pointer; font-size:24px;">&times;</span><div id="modalBody"></div></div>`;
        document.body.appendChild(modal);
    }
    document.getElementById('modalBody').innerHTML = html;
    modal.style.display = 'flex';
}

window.closeModal = function() {
    const modal = document.getElementById('globalModal');
    if (modal) modal.style.display = 'none';
};