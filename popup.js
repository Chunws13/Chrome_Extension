document.addEventListener('DOMContentLoaded', function() {
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const filterToggle = document.getElementById('filterToggle');

    // 저장된 작업 불러오기
    function loadTasks() {
        chrome.storage.sync.get({tasks: []}, function(data) {
            taskList.innerHTML = ''; // 목록을 지우고 다시 로드
            data.tasks.forEach(task => addTaskToDOM(task.text, task.id, task.completed));
        });
    }

    // 버튼 클릭 또는 Enter 키로 작업 추가 처리
    function handleAddTask() {
        const taskText = taskInput.value.trim();
        if (taskText !== '') {
            const taskId = 'task-' + Date.now();
            addTaskToDOM(taskText, taskId, false);
            saveTask(taskText, taskId);
            taskInput.value = '';
        }
    }

    // DOM에 작업 항목 추가
    function addTaskToDOM(taskText, taskId, taskCompleted) {
        const li = document.createElement('li');
        li.setAttribute('id', taskId);

        const textSpan = document.createElement('span');
        textSpan.textContent = taskText;
        textSpan.className = 'task-text';

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'delete';
        deleteBtn.className = 'delete-btn';

        const completeBtn = document.createElement('button');
        completeBtn.textContent = 'complete';
        completeBtn.className = 'complete-btn';

        console.log(`${taskId} ${taskCompleted} $`)
        if (taskCompleted) {
            li.classList.add('completed');
        };

        deleteBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            removeTask(taskId);
        });

        completeBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            li.classList.toggle('completed');
            toggleTask(taskId);
            loadTasks()
        });

        li.appendChild(textSpan);
        li.appendChild(completeBtn);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    }

    // 스토리지에 작업 저장
    function saveTask(taskText, taskId) {
        chrome.storage.sync.get({tasks: []}, function(data) {
            const tasks = data.tasks;
            tasks.push({text: taskText, id: taskId, completed: false});
            chrome.storage.sync.set({tasks: tasks});
        });
    }

    // 스토리지에서 작업 제거
    function removeTask(taskId) {
        chrome.storage.sync.get({tasks: []}, function(data) {
            const tasks = data.tasks.filter(task => task.id !== taskId);
            chrome.storage.sync.set({tasks: tasks}, function() {
                loadTasks(); // 목록 새로고침
            });
        });
    }
    
    // 스토리지에서 작업 토글
    function toggleTask(taskId) {
        chrome.storage.sync.get({tasks: []}, function(data) {
            const updatedTask = data.tasks.map((task) => {
                if (task.id === taskId) {
                    console.log(`task ${task.completed} > ${!task.completed}`)
                    return {...task, completed: !task.completed}
                };
                return task;
            });
            chrome.storage.sync.set({tasks: updatedTask}, function() {
            if (chrome.runtime.lastError) {
                console.error("fail:", chrome.runtime.lastError);
            } else {
                console.log("suceess");
            }
        })
        });
    }

    // 이벤트 리스너 설정
    addTaskBtn.addEventListener('click', handleAddTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleAddTask();
        }
    });

    filterToggle.addEventListener('change', function() {
        const tasks = document.querySelectorAll('li');
        tasks.forEach(task => {
            if (this.checked) {
                // 스위치가 켜지면 완료된(completed) 항목만 보여줌
                if (task.classList.contains('completed')) {
                    task.style.display = 'none';
                } else {
                    task.style.display = 'flex';
                }
            } else {
                // 스위치가 꺼지면 모든 항목을 다 보여줌
                task.style.display = 'flex';
            }
            });
        });

    // 팝업이 열릴 때 작업 목록 로드
    loadTasks();
});
