function showInterface(interfaceId) {
    // 隐藏所有界面
    var interfaces = document.querySelectorAll('.interface');
    interfaces.forEach(function(iface) {
        iface.style.display = 'none';
    });
    
    // 显示选定的界面
    document.getElementById(interfaceId).style.display = 'block';
    
    // 更改背景图片
    if (interfaceId === 'main-menu') {
        document.body.style.backgroundImage = "url('./img/1.png')";
    } else if (interfaceId === 'game') {
        document.body.style.backgroundImage = "url('./img/3.png')"; 
    } else if (interfaceId === 'settings') {
        document.body.style.backgroundImage = "url('./img/2.png')"; 
    } else if (interfaceId === 'gallery') {
        document.body.style.backgroundImage = "url('./img/4.png')"; 
    }
}

function toggleMusic() {
    var music = document.getElementById('bg-music');
    var btn = document.getElementById('music-toggle');
    if (music.paused) {
        music.play();
        btn.textContent = '音乐：开启';
    } else {
        music.pause();
        btn.textContent = '音乐：关闭';
    }
}

function setVolume(volume) {
    var music = document.getElementById('bg-music');
    music.volume = volume;
}

// 普通模式符号
var normalSymbols = ['🐱','🦋','🐙','🦀'];
// 进阶模式符号
var advancedSymbols = ['🐱','🦋','🐙','🦀','🐱','🦋','🐙','🦀','🐱','🦋','🐙','🦀'];
// 当前使用的符号数组
var currentSymbols = normalSymbols;
// 当前模式（normal/advanced）
var currentMode = 'normal';

var firstSelection = null;
var secondSelection = null;
var matchedPairs = 0;
var timeLeft = 60;
var attemptsLeft = 15;
var timerId = null;
var lockBoard = false;

function shuffle(array) {
    for (var i = array.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var temp = array[i];
        array[i] = array[j];
        array[j] = temp;
    }
    return array;
}

function createBoard() {
    var board = document.getElementById('game-board');
    board.innerHTML = '';
    // 根据当前模式选择符号数组
    var symbols = currentSymbols.concat(currentSymbols);
    shuffle(symbols);

    symbols.forEach(function(symbol, index) {
        var button = document.createElement('button');
        button.className = 'game-tile';
        button.dataset.symbol = symbol;
        button.dataset.index = index;
        button.addEventListener('click', function() {
            onTileClick(button);
        });
        board.appendChild(button);
    });
    // 更新已消除目标数显示
    updateTargetCount();
}

function switchMode(mode) {
    currentMode = mode;
    currentSymbols = mode === 'advanced' ? advancedSymbols : normalSymbols;
    // 重置游戏并加载对应模式的棋盘（包含时长重置）
    resetGame(); 
    // 更新模式显示
    document.getElementById('current-mode').textContent = mode === 'normal' ? '普通模式' : '进阶模式';
}

// 更新已消除目标数
function updateTargetCount() {
    document.getElementById('matched-target').textContent = currentSymbols.length;
}

function resetGame() {
    clearInterval(timerId);
    firstSelection = null;
    secondSelection = null;
    matchedPairs = 0;
    // 普通模式20秒，进阶模式60秒
    timeLeft = currentMode === 'normal' ? 20 : 60; 
    // 进阶模式
    attemptsLeft = currentMode === 'advanced' ? 20 : 10;
    lockBoard = false;
    document.getElementById('game-message').textContent = '';
    updateInfo();
    createBoard();
    startTimer();
}

function startTimer() {
    clearInterval(timerId);
    var timeDisplay = document.getElementById('time-left');
    timerId = setInterval(function() {
        timeLeft -= 1;
        if (timeLeft <= 0) {
            clearInterval(timerId);
            loseGame('时间耗尽，挑战失败。');
            return;
        }
        updateInfo();
    }, 1000);
}

function updateInfo() {
    document.getElementById('time-left').textContent = timeLeft;
    document.getElementById('attempts-left').textContent = attemptsLeft;
    document.getElementById('matched-count').textContent = matchedPairs;
}

function onTileClick(tile) {
    if (lockBoard || tile.classList.contains('matched') || tile.classList.contains('revealed')) {
        return;
    }

    revealTile(tile);

    if (!firstSelection) {
        firstSelection = tile;
        return;
    }

    secondSelection = tile;
    lockBoard = true;

    if (firstSelection.dataset.symbol === secondSelection.dataset.symbol) {
        matchTiles();
    } else {
        attemptsLeft -= 1;
        updateInfo();
        // 先更新次数再判断是否失败
        if (attemptsLeft <= 0) {
            loseGame('错误次数用完，挑战失败。');
            // 立即重置选中状态并解锁
            resetSelections();
            lockBoard = false;
        } else {
            setTimeout(function() {
                hideTile(firstSelection);
                hideTile(secondSelection);
                resetSelections();
                lockBoard = false;
            }, 600);
        }
    }
}

function revealTile(tile) {
    tile.textContent = tile.dataset.symbol;
    tile.classList.add('revealed');
}

function hideTile(tile) {
    tile.textContent = '';
    tile.classList.remove('revealed');
}

function matchTiles() {
    firstSelection.classList.add('matched');
    secondSelection.classList.add('matched');
    matchedPairs += 1;
    updateInfo();
    resetSelections();
    lockBoard = false;

    if (matchedPairs >= currentSymbols.length) {
        winGame();
    }
}

function resetSelections() {
    firstSelection = null;
    secondSelection = null;
}

function winGame() {
    clearInterval(timerId);
    document.getElementById('game-message').textContent = `恭喜你！${currentMode === 'normal' ? '普通模式' : '进阶模式'}通关成功！`;
}

function loseGame(reason) {
    clearInterval(timerId);
    lockBoard = true;
    // 确保提示文字正确显示
    document.getElementById('game-message').textContent = reason;
    // 如果是错误次数用完，明确显示"游戏失败"
    if (reason.includes('错误次数用完')) {
        document.getElementById('game-message').textContent = '游戏失败：' + reason;
    }
}


// 提交评分逻辑
function submitRating() {
    const scoreInput = document.getElementById('score-input');
    // 获取输入值并转为数字
    const score = Number(scoreInput.value);
    
    // 验证输入
    if (isNaN(score) || score < 1 || score > 10) {
        alert('数字已超出评价范围，请重新打分（仅支持1-10分）！');
        scoreInput.value = ''; // 清空输入框
        scoreInput.focus(); // 聚焦输入框
    } else {
        alert(`已成功打分：${score}分！感谢您的评价～`);
        scoreInput.value = ''; // 清空输入框
    }
}