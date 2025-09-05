// Обработка формы логина
document.getElementById('login-form').addEventListener('submit', function(event) {
    event.preventDefault(); // Предотвращаем отправку формы по умолчанию
    const username = document.getElementById('username').value.trim(); // Убираем пробелы
    const password = document.getElementById('password').value.trim(); // Убираем пробелы
    
    if (username === 'Alisher' && password === '12345') {
        document.getElementById('login-container').classList.add('hidden'); // Скрываем контейнер логина
        document.getElementById('main-container').classList.remove('hidden'); // Показываем основной контейнер
        loadPatients(); // Загружаем данные пациентов
    } else {
        alert('Неверный логин или пароль'); // Выводим сообщение об ошибке
    }
});

// Обработка кнопки выхода
document.getElementById('logout-btn').addEventListener('click', function() {
    document.getElementById('main-container').classList.add('hidden'); // Скрываем основной контейнер
    document.getElementById('login-container').classList.remove('hidden'); // Показываем контейнер логина
    document.getElementById('login-form').reset(); // Сбрасываем форму логина
});

// Загрузка пациентов с сервера
function loadPatients() {
    fetch('/api/patients') // Делаем GET запрос к API
        .then(response => {
            if (!response.ok) { // Проверяем, что ответ успешный
                throw new Error('Ошибка сети: ' + response.status);
            }
            return response.json(); // Парсим JSON из ответа
        })
        .then(data => {
            if (data.message === 'success') { // Проверяем, что данные успешно получены
                let tableBody = document.getElementById('patient-table-body'); // Получаем тело таблицы
                tableBody.innerHTML = ''; // Очищаем таблицу
                data.data.forEach(patient => { // Перебираем данные пациентов
                    let row = tableBody.insertRow(); // Создаем новую строку
                    row.insertCell(0).innerText = patient.name; // Вставляем ФИО
                    row.insertCell(1).innerText = patient.admissionDate; // Вставляем дату поступления
                    row.insertCell(2).innerText = patient.dischargeDate; // Вставляем дату выписки
                    row.insertCell(3).innerText = patient.diagnosis; // Вставляем диагноз
                    row.insertCell(4).innerText = patient.doctorName; // Вставляем имя врача
                    row.insertCell(5).innerText = patient.medications; // Вставляем назначенные лекарства
                    row.insertCell(6).innerText = patient.roomNumber; // Вставляем номер палаты
                    // Создаем ячейку для кнопок действий
                    let actionsCell = row.insertCell(7);
                    actionsCell.innerHTML = `
                        <button class="edit-btn" data-id="${patient.id}">Редактировать</button>
                        <button class="delete-btn" data-id="${patient.id}">Удалить</button>
                    `;
                });
            } else {
                console.error('Ошибка при загрузке данных пациентов:', data.message); // Логируем ошибку
                alert('Ошибка при загрузке данных пациентов'); // Выводим сообщение об ошибке
            }
        })
        .catch(error => {
            console.error('Ошибка при загрузке пациентов:', error); // Логируем ошибку
            alert('Ошибка при загрузке пациентов: ' + error.message); // Выводим сообщение об ошибке
        });
}

// Обработка формы пациентов
document.getElementById('patient-form').addEventListener('submit', function(event) {
    event.preventDefault(); // Предотвращаем отправку формы по умолчанию
    let name = document.getElementById('name').value.trim(); // Убираем пробелы
    let admissionDate = document.getElementById('admission-date').value; // Получаем дату поступления
    let dischargeDate = document.getElementById('discharge-date').value; // Получаем дату выписки
    let diagnosis = document.getElementById('diagnosis').value.trim(); // Убираем пробелы
    let doctorName = document.getElementById('doctor-name').value.trim(); // Убираем пробелы
    let medications = document.getElementById('medications').value.trim(); // Убираем пробелы
    let roomNumber = document.getElementById('room-number').value.trim(); // Убираем пробелы

    // Валидация
    if (!/^[а-яА-Я\s]+$/.test(name) || !/^[а-яА-Я\s]+$/.test(doctorName)) {
        alert('ФИО пациента и врача должны содержать только кириллицу и пробелы'); // Выводим сообщение об ошибке
        return;
    }
    if (!admissionDate || !dischargeDate) {
        alert('Выберите даты поступления и выписки'); // Выводим сообщение об ошибке
        return;
    }
    if (new Date(admissionDate) > new Date(dischargeDate)) {
        alert('Дата поступления не может быть позже даты выписки'); // Выводим сообщение об ошибке
        return;
    }
    if (!/^\d+$/.test(roomNumber)) {
        alert('Номер палаты должен содержать только цифры'); // Выводим сообщение об ошибке
        return;
    }

    let patient = { // Создаем объект пациента
        name,
        admissionDate,
        dischargeDate,
        diagnosis,
        doctorName,
        medications,
        roomNumber
    };

    fetch('/api/patients', { // Отправляем POST запрос к API
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(patient)
    })
        .then(response => {
            if (!response.ok) { // Проверяем, что ответ успешный
                throw new Error('Ошибка сети: ' + response.status);
            }
            return response.json(); // Парсим JSON из ответа
        })
        .then(data => {
            if (data.message === 'success') { // Проверяем, что данные успешно добавлены
                loadPatients(); // Перезагружаем данные пациентов
                document.getElementById('patient-form').reset(); // Сбрасываем форму
            } else {
                console.error('Ошибка при добавлении пациента:', data.message); // Логируем ошибку
                alert('Ошибка при добавлении пациента'); // Выводим сообщение об ошибке
            }
        })
        .catch(error => {
            console.error('Ошибка при добавлении пациента:', error); // Логируем ошибку
            alert('Ошибка при добавлении пациента: ' + error.message); // Выводим сообщение об ошибке
        });
});

// Поиск
document.getElementById('search').addEventListener('input', function() {
    let searchValue = this.value.toLowerCase(); // Получаем значение поиска в нижнем регистре
    let rows = document.querySelectorAll('#patient-table-body tr'); // Получаем все строки таблицы
    rows.forEach(row => {
        let name = row.cells[0].innerText.toLowerCase(); // Получаем имя пациента в нижнем регистре
        row.style.display = name.includes(searchValue) ? '' : 'none'; // Скрываем или показываем строку в зависимости от поиска
    });
});

// Формирование отчёта в Excel
document.getElementById('generate-report').addEventListener('click', function() {
    try {
        fetch('/api/patients') // Делаем GET запрос к API
            .then(response => {
                if (!response.ok) { // Проверяем, что ответ успешный
                    throw new Error('Ошибка сети: ' + response.status);
                }
                return response.json(); // Парсим JSON из ответа
            })
            .then(data => {
                if (data.message === 'success') { // Проверяем, что данные успешно получены
                    if (data.data.length === 0) { // Проверяем, что данные не пустые
                        alert('Нет данных для отчёта'); // Выводим сообщение об ошибке
                        return;
                    }

                    console.log('Preparing Excel report with data:', data.data); // Логируем данные

                    // Подготовка данных для Excel
                    const ws_data = [
                        ['Отчёт по пациентам'],
                        ['Национальный хирургический центр им. М.М. Мамакеева'],
                        ['Дата формирования: ' + new Date().toLocaleDateString('ru-RU')],
                        [],
                        ['ФИО', 'Дата поступления', 'Дата выписки', 'Диагноз', 'Лечащий врач', 'Лекарства', 'Палата']
                    ];

                    data.data.forEach(patient => { // Перебираем данные пациентов
                        ws_data.push([
                            patient.name || '',
                            patient.admissionDate || '',
                            patient.dischargeDate || '',
                            patient.diagnosis || '',
                            patient.doctorName || '',
                            patient.medications || '',
                            patient.roomNumber || ''
                        ]);
                    });

                    console.log('Excel data array:', ws_data); // Логируем данные для Excel

                    // Создание рабочей книги и листа
                    const ws = XLSX.utils.aoa_to_sheet(ws_data);
                    const wb = XLSX.utils.book_new();
                    XLSX.utils.book_append_sheet(wb, ws, 'Patients');

                    console.log('Workbook created, attempting to write file'); // Логируем создание книги

                    // Сохранение файла
                    const filename = 'patient_report_' + new Date().toISOString().split('T')[0] + '.xlsx';
                    XLSX.writeFile(wb, filename);

                    console.log('Excel file generated:', filename); // Логируем создание файла
                }
            })
            .catch(error => {
                console.error('Error fetching patients for report:', error); // Логируем ошибку
                alert('Ошибка при создании отчёта: ' + error.message); // Выводим сообщение об ошибке
            });
    } catch (error) {
        console.error('Ошибка при формировании отчёта:', error); // Логируем ошибку
        alert('Ошибка при формировании отчёта: ' + error.message); // Выводим сообщение об ошибке
    }
});

// Функция для генерации PDF
function generatePDF(filename) {
    const { jsPDF } = window.jspdf; // Получаем объект jsPDF
    fetch('/api/patients') // Делаем GET запрос к API
        .then(response => {
            if (!response.ok) { // Проверяем, что ответ успешный
                throw new Error('Ошибка сети: ' + response.status);
            }
            return response.json(); // Парсим JSON из ответа
        })
        .then(data => {
            if (data.message === 'success') { // Проверяем, что данные успешно получены
                if (data.data.length === 0) { // Проверяем, что данные не пустые
                    alert('Нет данных для сохранения'); // Выводим сообщение об ошибке
                    return;
                }

                // Создаём временный контейнер для таблицы
                const tempDiv = document.createElement('div');
                tempDiv.style.position = 'absolute';
                tempDiv.style.left = '-9999px';
                tempDiv.style.background = '#415a77';
                tempDiv.style.color = 'white';
                tempDiv.style.fontFamily = 'Arial, sans-serif';
                tempDiv.innerHTML = `
                    <h2>Национальный хирургический центр им. М.М. Мамакеева</h2>
                    <h1>Учёт пациентов, выбывших из стационара</h1>
                    <table style="width:100%; border-collapse: collapse;">
                        <thead>
                            <tr style="border: 1px solid white;">
                                <th style="padding:10px; border: 1px solid white;">ФИО</th>
                                <th style="padding:10px; border: 1px solid white;">Дата поступления</th>
                                <th style="padding:10px; border: 1px solid white;">Дата выписки</th>
                                <th style="padding:10px; border: 1.5px solid white;">Диагноз</th>
                                <th style="padding:10px; border: 1px solid white;">Лечащий врач</th>
                                <th style="padding:10px; border: 1px solid white;">Лекарства</th>
                                <th style="padding:10px; border: 1px solid white;">Палата</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.data.map(p => `
                                <tr style="border: 1px solid white;">
                                    <td style="padding:10px; border: 1px solid white;">${p.name}</td>
                                    <td style="padding:10px; border: 1px solid white;">${p.admissionDate}</td>
                                    <td style="padding:10px; border: 1px solid white;">${p.dischargeDate}</td>
                                    <td style="padding:10px; border: 1px solid white;">${p.diagnosis}</td>
                                    <td style="padding:10px; border: 1px solid white;">${p.doctorName}</td>
                                    <td style="padding:10px; border: 1px solid white;">${p.medications}</td>
                                    <td style="padding:10px; border: 1px solid white;">${p.roomNumber}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
                document.body.appendChild(tempDiv);

                // Генерация PDF
                html2canvas(tempDiv).then(canvas => {
                    const imgData = canvas.toDataURL('image/png');
                    const doc = new jsPDF({
                        orientation: 'landscape',
                        unit: 'px',
                        format: 'a4'
                    });
                    const imgProps = doc.getImageProperties(imgData);
                    const pdfWidth = doc.internal.pageSize.getWidth();
                    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
                    doc.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
                    doc.save(filename);
                    document.body.removeChild(tempDiv);
                });
            }
        })
        .catch(error => {
            console.error('Error generating PDF:', error); // Логируем ошибку
            alert('Ошибка при создании PDF: ' + error.message); // Выводим сообщение об ошибке
        });
}

// Меню Файл
const fileMenuBtn = document.getElementById('file-menu-btn');
const fileDropdown = document.getElementById('file-dropdown');
fileMenuBtn.addEventListener('click', () => {
    fileDropdown.classList.toggle('active');
    editDropdown.classList.remove('active');
});

// Меню Правка
const editMenuBtn = document.getElementById('edit-menu-btn');
const editDropdown = document.getElementById('edit-dropdown');
editMenuBtn.addEventListener('click', () => {
    editDropdown.classList.toggle('active');
    fileDropdown.classList.remove('active');
});

// Обработка кнопок редактирования и удаления
document.getElementById('patient-table-body').addEventListener('click', function(event) {
    if (event.target.classList.contains('edit-btn')) {
        const id = event.target.dataset.id;
        editPatient(id);
    } else if (event.target.classList.contains('delete-btn')) {
        const id = event.target.dataset.id;
        deletePatient(id);
    }
});

// Функция редактирования пациента
function editPatient(id) {
    // Получаем данные пациента
    fetch(`/api/patients/${id}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Ошибка сети: ' + response.status);
            }
            return response.json();
        })
        .then(data => {
            if (data.message === 'success') {
                const patient = data.data;
                // Заполняем форму данными пациента
                document.getElementById('name').value = patient.name;
                document.getElementById('admission-date').value = patient.admissionDate;
                document.getElementById('discharge-date').value = patient.dischargeDate;
                document.getElementById('diagnosis').value = patient.diagnosis;
                document.getElementById('doctor-name').value = patient.doctorName;
                document.getElementById('medications').value = patient.medications;
                document.getElementById('room-number').value = patient.roomNumber;
                // Изменяем форму для обновления
                document.getElementById('patient-form').dataset.id = id;
                document.getElementById('patient-form').addEventListener('submit', updatePatient);
            }
        })
        .catch(error => {
            console.error('Error editing patient:', error); // Логируем ошибку
            alert('Ошибка при редактировании пациента: ' + error.message); // Выводим сообщение об ошибке
        });
}

// Функция обновления пациента
function updatePatient(event) {
    event.preventDefault(); // Предотвращаем отправку формы по умолчанию
    const id = event.target.dataset.id;
    const name = document.getElementById('name').value.trim();
    const admissionDate = document.getElementById('admission-date').value;
    const dischargeDate = document.getElementById('discharge-date').value;
    const diagnosis = document.getElementById('diagnosis').value.trim();
    const doctorName = document.getElementById('doctor-name').value.trim();
    const medications = document.getElementById('medications').value.trim();
    const roomNumber = document.getElementById('room-number').value.trim();

    // Валидация
    if (!/^[а-яА-Я\s]+$/.test(name) || !/^[а-яА-Я\s]+$/.test(doctorName)) {
        alert('ФИО пациента и врача должны содержать только кириллицу и пробелы'); // Выводим сообщение об ошибке
        return;
    }
    if (!admissionDate || !dischargeDate) {
        alert('Выберите даты поступления и выписки'); // Выводим сообщение об ошибке
        return;
    }
    if (new Date(admissionDate) > new Date(dischargeDate)) {
        alert('Дата поступления не может быть позже даты выписки'); // Выводим сообщение об ошибке
        return;
    }
    if (!/^\d+$/.test(roomNumber)) {
        alert('Номер палаты должен содержать только цифры'); // Выводим сообщение об ошибке
        return;
    }

    let patient = { // Создаем объект пациента
        name,
        admissionDate,
        dischargeDate,
        diagnosis,
        doctorName,
        medications,
        roomNumber
    };

    fetch(`/api/patients/${id}`, { // Отправляем PUT запрос к API
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(patient)
    })
        .then(response => {
            if (!response.ok) { // Проверяем, что ответ успешный
                throw new Error('Ошибка сети: ' + response.status);
            }
            return response.json();
        })
        .then(data => {
            if (data.message === 'updated') { // Проверяем, что данные успешно обновлены
                loadPatients(); // Перезагружаем данные пациентов
                // Сбрасываем форму
                document.getElementById('patient-form').removeAttribute('data-id');
                document.getElementById('patient-form').removeEventListener('submit', updatePatient);
                document.getElementById('patient-form').reset();
            }
        })
        .catch(error => {
            console.error('Error updating patient:', error); // Логируем ошибку
            alert('Ошибка при обновлении пациента: ' + error.message); // Выводим сообщение об ошибке
        });
}

// Функция удаления пациента
function deletePatient(id) {
    if (confirm('Вы уверены, что хотите удалить этого пациента?')) { // Запрашиваем подтверждение
        fetch(`/api/patients/${id}`, { // Отправляем DELETE запрос к API
            method: 'DELETE'
        })
            .then(response => {
                if (!response.ok) { // Проверяем, что ответ успешный
                    throw new Error('Ошибка сети: ' + response.status);
                }
                return response.json();
            })
            .then(data => {
                if (data.message === 'deleted') { // Проверяем, что данные успешно удалены
                    loadPatients(); // Перезагружаем данные пациентов
                } else {
                    console.error('Ошибка при удалении пациента:', data.message); // Логируем ошибку
                    alert('Ошибка при удалении пациента: ' + data.message); // Выводим сообщение об ошибке
                }
            })
            .catch(error => {
                console.error('Error deleting patient:', error); // Логируем ошибку
                alert('Ошибка при удалении пациента: ' + error.message); // Выводим сообщение об ошибке
            });
    }
}