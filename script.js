// Firebase SDK import
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getDatabase, ref, set, get, onValue, remove, push, update } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";

// Firebase 설정
const firebaseConfig = {
    apiKey: "AIzaSyAhTFz9gAe6lq-znK9ap3X5zItN6X0a1oA",
    authDomain: "todolist-hwang.firebaseapp.com",
    projectId: "todolist-hwang",
    storageBucket: "todolist-hwang.firebasestorage.app",
    messagingSenderId: "365091285610",
    appId: "1:365091285610:web:aca61ef7ad212675553813",
    databaseURL: "https://todolist-hwang-default-rtdb.firebaseio.com/"
};

// Firebase 초기화
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const todosRef = ref(database, 'todos');

// Firebase 연결 확인
console.log('Firebase 초기화 완료');
console.log('Database URL:', firebaseConfig.databaseURL);
console.log('Database 객체:', database);

// DOM 요소 가져오기
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const todoCount = document.getElementById('todoCount');
const clearCompleted = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filter-btn');

// 상태 관리
let todos = [];
let currentFilter = 'all';

// Firebase에서 할일 불러오기 (실시간 동기화)
function loadTodos() {
    console.log('데이터 불러오기 시작...');
    onValue(todosRef, (snapshot) => {
        const data = snapshot.val();
        console.log('데이터 수신:', data);
        if (data) {
            // Firebase 객체를 배열로 변환
            todos = Object.keys(data).map(key => ({
                id: key,
                ...data[key]
            }));
            console.log('할일 목록 로드 완료:', todos.length, '개');
        } else {
            todos = [];
            console.log('저장된 할일이 없습니다.');
        }
        renderTodos();
        updateTodoCount();
    }, (error) => {
        console.error('데이터 불러오기 실패:', error);
        console.error('에러 코드:', error.code);
        console.error('에러 메시지:', error.message);
        alert(`데이터를 불러오는 중 오류가 발생했습니다.\n\n에러: ${error.message}\n\nFirebase 콘솔에서 보안 규칙을 확인해주세요.`);
    });
}

// Firebase에 할일 저장하기
async function saveTodos() {
    try {
        // Firebase는 객체 형태로 저장하므로 배열을 객체로 변환
        const todosObject = {};
        todos.forEach(todo => {
            const { id, ...todoData } = todo;
            todosObject[id] = todoData;
        });
        
        await set(todosRef, todosObject);
        updateTodoCount();
    } catch (error) {
        console.error('데이터 저장 실패:', error);
        alert('데이터 저장 중 오류가 발생했습니다.');
    }
}

// 할일 추가
async function addTodo() {
    const text = todoInput.value.trim();
    
    if (text === '') {
        alert('할일을 입력해주세요!');
        return;
    }

    const newTodoRef = push(todosRef);
    const newTodo = {
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    console.log('할일 추가 시도:', newTodo);
    console.log('저장 경로:', newTodoRef.key);

    try {
        await set(newTodoRef, newTodo);
        console.log('할일 추가 성공!');
        todoInput.value = '';
        todoInput.focus();
    } catch (error) {
        console.error('할일 추가 실패:', error);
        console.error('에러 코드:', error.code);
        console.error('에러 메시지:', error.message);
        alert(`할일 추가 중 오류가 발생했습니다.\n\n에러: ${error.message}\n\nFirebase 콘솔에서 보안 규칙을 확인해주세요.\n\n현재 보안 규칙이 읽기/쓰기를 허용하는지 확인하세요.`);
    }
}

// 할일 삭제
async function deleteTodo(id) {
    try {
        const todoRef = ref(database, `todos/${id}`);
        await remove(todoRef);
    } catch (error) {
        console.error('할일 삭제 실패:', error);
        alert('할일 삭제 중 오류가 발생했습니다.');
    }
}

// 할일 완료 상태 토글
async function toggleTodo(id) {
    try {
        const todo = todos.find(t => t.id === id);
        if (!todo) return;

        const todoRef = ref(database, `todos/${id}`);
        await update(todoRef, {
            completed: !todo.completed
        });
    } catch (error) {
        console.error('할일 상태 변경 실패:', error);
        alert('할일 상태 변경 중 오류가 발생했습니다.');
    }
}

// 필터링된 할일 목록 가져오기
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// 할일 목록 렌더링
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    if (filteredTodos.length === 0) {
        todoList.innerHTML = `
            <div class="empty-state">
                <p>📭 할일이 없습니다</p>
                <p>새로운 할일을 추가해보세요!</p>
            </div>
        `;
        return;
    }

    todoList.innerHTML = filteredTodos.map(todo => `
        <li class="todo-item ${todo.completed ? 'completed' : ''}">
            <input 
                type="checkbox" 
                class="todo-checkbox" 
                ${todo.completed ? 'checked' : ''}
                onchange="toggleTodo('${todo.id}')"
            >
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <button class="delete-btn" onclick="deleteTodo('${todo.id}')">삭제</button>
        </li>
    `).join('');
}

// HTML 이스케이프 (XSS 방지)
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 할일 개수 업데이트
function updateTodoCount() {
    const activeCount = todos.filter(todo => !todo.completed).length;
    const totalCount = todos.length;
    todoCount.textContent = `${activeCount}개의 할일 (전체 ${totalCount}개)`;
}

// 완료된 항목 모두 삭제
async function clearCompletedTodos() {
    const completedTodos = todos.filter(todo => todo.completed);
    const completedCount = completedTodos.length;
    
    if (completedCount === 0) {
        alert('완료된 할일이 없습니다!');
        return;
    }

    if (confirm(`완료된 ${completedCount}개의 할일을 삭제하시겠습니까?`)) {
        try {
            const deletePromises = completedTodos.map(todo => {
                const todoRef = ref(database, `todos/${todo.id}`);
                return remove(todoRef);
            });
            await Promise.all(deletePromises);
        } catch (error) {
            console.error('완료된 항목 삭제 실패:', error);
            alert('완료된 항목 삭제 중 오류가 발생했습니다.');
        }
    }
}

// 필터 변경
function setFilter(filter) {
    currentFilter = filter;
    
    // 필터 버튼 활성화 상태 업데이트
    filterBtns.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderTodos();
}

// 이벤트 리스너
addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

clearCompleted.addEventListener('click', clearCompletedTodos);

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
    });
});

// 전역 함수로 등록 (인라인 이벤트 핸들러에서 사용)
window.toggleTodo = toggleTodo;
window.deleteTodo = deleteTodo;

// 초기화
console.log('애플리케이션 초기화 시작...');
loadTodos();
todoInput.focus();
console.log('애플리케이션 초기화 완료');

