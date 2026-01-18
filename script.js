// Game Toggle
let gameInterval;

function toggleGame(game) {
    document.querySelectorAll('.game-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.game-selector button').forEach(b => b.classList.remove('active'));
    clearInterval(gameInterval);
    
    if(game === 'ttt') {
        document.getElementById('tttSection').classList.add('active');
        document.getElementById('tttBtn').classList.add('active');
    } else if(game === 'bb') {
        document.getElementById('bbSection').classList.add('active');
        document.getElementById('bbBtn').classList.add('active');
    } else {
        document.getElementById('snakeSection').classList.add('active');
        document.getElementById('snakeBtn').classList.add('active');
    }
}

// --- Tic Tac Toe AI ---
let tttBoard = Array(9).fill(null);

function handleTTT(idx) {
    if(!tttBoard[idx]) {
        tttBoard[idx] = 'X';
        document.getElementById('c'+idx).innerText = 'X';
        if(!checkWin(tttBoard)) setTimeout(aiMove, 500);
    }
}

function aiMove() {
    let best = minimax(tttBoard, 'O').index;
    tttBoard[best] = 'O';
    document.getElementById('c'+best).innerText = 'O';
    checkWin(tttBoard);
}

function checkWin(b) {
    const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for(let p of wins) {
        if(b[p[0]] && b[p[0]]==b[p[1]] && b[p[0]]==b[p[2]]) {
            document.getElementById('tttStatus').innerText = "LOG: "+b[p[0]]+"_WON";
            return true;
        }
    }
    if(!b.includes(null)) { document.getElementById('tttStatus').innerText = "LOG: DRAW"; return true; }
    return false;
}

function minimax(nb, p) {
    let avail = nb.map((v,i) => v==null?i:null).filter(v => v!=null);
    if(checkRawWin(nb, 'X')) return {score:-10};
    if(checkRawWin(nb, 'O')) return {score:10};
    if(avail.length==0) return {score:0};
    let moves = [];
    for(let i=0; i<avail.length; i++) {
        let move = {index: avail[i]};
        nb[avail[i]] = p;
        move.score = minimax(nb, p=='O'?'X':'O').score;
        nb[avail[i]] = null;
        moves.push(move);
    }
    let best;
    if(p=='O') {
        let bs = -Infinity;
        for(let i=0; i<moves.length; i++) if(moves[i].score > bs) { bs=moves[i].score; best=i; }
    } else {
        let bs = Infinity;
        for(let i=0; i<moves.length; i++) if(moves[i].score < bs) { bs=moves[i].score; best=i; }
    }
    return moves[best];
}

function checkRawWin(b, p) {
    const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    return wins.some(w => w.every(i => b[i] === p));
}

function resetTTT() {
    tttBoard.fill(null);
    for(let i=0; i<9; i++) document.getElementById('c'+i).innerText = '';
    document.getElementById('tttStatus').innerText = "LOG: WAITING_FOR_USER...";
}

// --- Blinkenball ---
let bbCanvas = document.getElementById('bbCanvas');
let bbCtx = bbCanvas.getContext('2d');
let bx, by, bdx, bdy, pX, bbScore, bbLives, bbLevel, bbBricks;

function initBB() {
    bbLevel = 1; bbScore = 0; bbLives = 3;
    startLevel();
    clearInterval(gameInterval);
    gameInterval = setInterval(drawBB, 10);
}

function startLevel() {
    bx = 300; by = 350; bdx = 3; bdy = -3;
    pX = 250;
    bbBricks = [];
    for(let c=0; c<7; c++) {
        bbBricks[c] = [];
        for(let r=0; r<3; r++) bbBricks[c][r] = {x:0, y:0, s:1};
    }
}

function drawBB() {
    bbCtx.clearRect(0,0,600,400);
    let active = 0;
    for(let c=0; c<7; c++) {
        for(let r=0; r<bbBricks[c].length; r++) {
            let b = bbBricks[c][r];
            if(b.s == 1) {
                active++;
                b.x = c*80 + 25; b.y = r*30 + 50;
                bbCtx.fillStyle = "#00ff41";
                bbCtx.fillRect(b.x, b.y, 70, 20);
                if(bx > b.x && bx < b.x+70 && by > b.y && by < b.y+20) { bdy = -bdy; b.s = 0; bbScore+=10; }
            }
        }
    }
    if(active==0) { bbLevel++; startLevel(); }
    bbCtx.fillStyle = "#00ff41";
    bbCtx.beginPath(); bbCtx.arc(bx, by, 8, 0, Math.PI*2); bbCtx.fill();
    bbCtx.fillRect(pX, 390, 100, 10);
    if(bx+bdx > 592 || bx+bdx < 8) bdx = -bdx;
    if(by+bdy < 8) bdy = -bdy;
    else if(by+bdy > 382) {
        if(bx > pX && bx < pX+100) bdy = -bdy;
        else { bbLives--; if(bbLives<=0) clearInterval(gameInterval); else startLevel(); }
    }
    bx += bdx; by += bdy;
    document.getElementById('bbStatus').innerText = `LEVEL: ${bbLevel} | SCORE: ${bbScore} | LIVES: ${bbLives}`;
}

// --- Snake ---
let sCanvas = document.getElementById('snakeCanvas');
let sCtx = sCanvas.getContext('2d');
let snk, food, sdx, sdy, sScore;

function initSnake() {
    snk = [{x:10, y:10}]; sdx = 1; sdy = 0; sScore = 0;
    newFood();
    clearInterval(gameInterval);
    gameInterval = setInterval(drawSnake, 100);
}

function newFood() { food = {x: Math.floor(Math.random()*29), y: Math.floor(Math.random()*19)}; }

function drawSnake() {
    sCtx.clearRect(0,0,600,400);
    let head = {x: snk[0].x+sdx, y: snk[0].y+sdy};
    if(head.x<0 || head.x>29 || head.y<0 || head.y>19 || snk.some(s=>s.x==head.x && s.y==head.y)) {
        clearInterval(gameInterval); return;
    }
    snk.unshift(head);
    if(head.x == food.x && head.y == food.y) { sScore+=10; newFood(); } else snk.pop();
    sCtx.fillStyle = "#ff00ff"; sCtx.fillRect(food.x*20, food.y*20, 18, 18);
    sCtx.fillStyle = "#00ff41";
    snk.forEach(s => sCtx.fillRect(s.x*20, s.y*20, 18, 18));
    document.getElementById('snakeStatus').innerText = "SCORE: " + sScore;
}

// Controls
document.onkeydown = (e) => {
    // BB Controls
    if(e.key == "ArrowRight" && pX < 500) pX += 30;
    if(e.key == "ArrowLeft" && pX > 0) pX -= 30;
    // Snake Controls
    if(e.key == "ArrowUp" && sdy==0) {sdx=0; sdy=-1;}
    if(e.key == "ArrowDown" && sdy==0) {sdx=0; sdy=1;}
    if(e.key == "ArrowLeft" && sdx==0) {sdx=-1; sdy=0;}
    if(e.key == "ArrowRight" && sdx==0) {sdx=1; sdy=0;}
};