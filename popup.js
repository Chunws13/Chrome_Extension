document.addEventListener('DOMContentLoaded', function() {
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');

    // 저장된 작업 불러오기
    function loadTasks() {
        chrome.storage.sync.get({tasks: []}, function(data) {
            taskList.innerHTML = ''; // 목록을 지우고 다시 로드
            data.tasks.forEach(task => addTaskToDOM(task.text, task.id));
        });
    }

    // 버튼 클릭 또는 Enter 키로 작업 추가 처리
    function handleAddTask() {
        const taskText = taskInput.value.trim();
        if (taskText !== '') {
            const taskId = 'task-' + Date.now();
            addTaskToDOM(taskText, taskId);
            saveTask(taskText, taskId);
            taskInput.value = '';
        }
    }

    // DOM에 작업 항목 추가
    function addTaskToDOM(taskText, taskId) {
        const li = document.createElement('li');
        li.setAttribute('id', taskId);
        li.textContent = taskText;

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = '삭제';
        deleteBtn.className = 'delete-btn';
        deleteBtn.addEventListener('click', function(e) {
            e.stopPropagation(); // li 요소의 다른 이벤트 방지
            removeTask(taskId);
        });

        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    }

    // 스토리지에 작업 저장
    function saveTask(taskText, taskId) {
        chrome.storage.sync.get({tasks: []}, function(data) {
            const tasks = data.tasks;
            tasks.push({text: taskText, id: taskId});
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

    // 이벤트 리스너 설정
    addTaskBtn.addEventListener('click', handleAddTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleAddTask();
        }
    });

    // 팝업이 열릴 때 작업 목록 로드
    loadTasks();
});
