// 计时器状态
let isRunning = false;
let startTime = 0;
let elapsedTime = 0;
let timerInterval = null;

// DOM 元素
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const startPauseBtn = document.getElementById('startPauseBtn');
const resetBtn = document.getElementById('resetBtn');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
    updateDisplay();
});

// 格式化时间数字（补零）
function padZero(num) {
    return num.toString().padStart(2, '0');
}

// 格式化毫秒为 HH:MM:SS
function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${padZero(hours)}:${padZero(minutes)}:${padZero(seconds)}`;
}

// 更新显示
function updateDisplay() {
    const totalSeconds = Math.floor(elapsedTime / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    hoursEl.textContent = padZero(hours);
    minutesEl.textContent = padZero(minutes);
    secondsEl.textContent = padZero(seconds);

    // 更新页面标题
    if (isRunning) {
        document.title = `${formatTime(elapsedTime)} - 计时器`;
    } else {
        document.title = '计时器';
    }
}

// 开始/暂停
function toggleTimer() {
    if (isRunning) {
        // 暂停
        clearInterval(timerInterval);
        isRunning = false;
        startPauseBtn.textContent = '继续';

        // 保存到历史记录
        saveToHistory(elapsedTime);
    } else {
        // 开始
        startTime = Date.now() - elapsedTime;
        timerInterval = setInterval(() => {
            elapsedTime = Date.now() - startTime;
            updateDisplay();
        }, 100);
        isRunning = true;
        startPauseBtn.textContent = '暂停';
    }
}

// 重置
function resetTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    elapsedTime = 0;
    startPauseBtn.textContent = '开始';
    updateDisplay();
}

// 保存到历史记录
function saveToHistory(time) {
    if (time === 0) return;

    const history = JSON.parse(localStorage.getItem('timerHistory') || '[]');
    const record = {
        time: time,
        formattedTime: formatTime(time),
        date: new Date().toLocaleString('zh-CN')
    };

    history.unshift(record);

    // 最多保存20条记录
    if (history.length > 20) {
        history.pop();
    }

    localStorage.setItem('timerHistory', JSON.stringify(history));
    renderHistory();
}

// 加载历史记录
function loadHistory() {
    renderHistory();
}

// 渲染历史记录
function renderHistory() {
    const history = JSON.parse(localStorage.getItem('timerHistory') || '[]');

    if (history.length === 0) {
        historyList.innerHTML = '<li class="empty-message">暂无记录</li>';
        return;
    }

    historyList.innerHTML = history.map(record => `
        <li>
            <span class="time-value">${record.formattedTime}</span>
            <span class="time-date">${record.date}</span>
        </li>
    `).join('');
}

// 清除历史记录
function clearHistory() {
    if (confirm('确定要清除所有历史记录吗？')) {
        localStorage.removeItem('timerHistory');
        renderHistory();
    }
}

// 全屏切换
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.log('全屏模式不可用');
        });
    } else {
        document.exitFullscreen();
    }
}

// 事件监听
startPauseBtn.addEventListener('click', toggleTimer);
resetBtn.addEventListener('click', resetTimer);
fullscreenBtn.addEventListener('click', toggleFullscreen);
clearHistoryBtn.addEventListener('click', clearHistory);

// 键盘快捷键
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        toggleTimer();
    } else if (e.code === 'KeyR') {
        resetTimer();
    } else if (e.code === 'KeyF') {
        toggleFullscreen();
    }
});
