let P1 = "";
let P2 = "";
let CPU = "";

let vsCPU = false;
let vsPlayer = false;

let turn = "";

let isCpuThinking = false;

const WINNING_COMBINATIONS = [
    ['cell-1', 'cell-2', 'cell-3'], // Horizontales
    ['cell-4', 'cell-5', 'cell-6'],
    ['cell-7', 'cell-8', 'cell-9'],
    ['cell-1', 'cell-4', 'cell-7'], // Verticales
    ['cell-2', 'cell-5', 'cell-8'],
    ['cell-3', 'cell-6', 'cell-9'],
    ['cell-1', 'cell-5', 'cell-9'], // Diagonales
    ['cell-3', 'cell-5', 'cell-7']
];

document.addEventListener('DOMContentLoaded', async function(){
    loadGameState();

    await selectMark();
    await newGame();

    await selectCell();

    await restart();
    await quit();
    await nextRound();
});




function selectCell(){
    const boardCell = document.querySelectorAll('.board__cell');

    boardCell.forEach(cell =>{

        cell.addEventListener('mouseenter', function(){
            if (isCpuThinking) return;
            if(!cell.classList.contains('board__cell--active')){
                const imgPreview = document.createElement('IMG');
                imgPreview.classList.add('img-preview');

                if (turn === "X") {
                    imgPreview.src = "assets/icon-x-outline.svg";
                } else if (turn === "O") {
                    imgPreview.src = "assets/icon-o-outline.svg";
                }

                cell.appendChild(imgPreview);
            }
        });

        cell.addEventListener('mouseleave', function(){
            if (isCpuThinking) return;
            if(!cell.classList.contains('board__cell--active')){
                const preview = cell.querySelector('.img-preview');
                if(preview) {
                    preview.remove();
                }
            }
        });

        cell.addEventListener('click', function(){
            if (isCpuThinking) return;

            if(!cell.classList.contains('board__cell--active')){

                const preview = cell.querySelector('.img-preview');
                if(preview) {
                    preview.remove();
                }

                var imgMark = document.createElement('IMG');
                const XImg = "assets/icon-x.svg";
                const OImg = "assets/icon-o.svg"

                switch(turn){
                    case "X":
                        imgMark.src = XImg;
                        break;
                    case "O":
                        imgMark.src = OImg;
                        break;
                }

                cell.classList.add('board__cell--active');
                cell.appendChild(imgMark);

                const status = checkGameStatus();
                updateScores(status);

                if (status) {
                    if (status === "TIED") {
                        tied();
                    } else {
                        winLoss(status);
                    }
                    return; 
                }

                turn = (turn === "X") ? "O" : "X";
                updateIconTurn();
                saveGameState();

                if(vsCPU){
                    executeCPUMove();
                }

            }
        });
    });
}

function saveGameState() {

    const boardState = {};
    for (let i = 1; i <= 9; i++) {
        const cellId = `cell-${i}`;
        const cell = document.getElementById(cellId);
        const img = cell ? cell.querySelector('img:not(.img-preview)') : null; 

        if (img) {
            if (img.src.includes('icon-x.svg')) boardState[cellId] = "X";
            else if (img.src.includes('icon-o.svg')) boardState[cellId] = "O";
        } else {
            boardState[cellId] = "";
        }
    }

    const gameState = {
        P1: P1,
        P2: P2,
        CPU: CPU,
        vsCPU: vsCPU,
        vsPlayer: vsPlayer,
        turn: turn,
        boardState: boardState,
        scores: {
            x: document.querySelector('#x-score').textContent,
            o: document.querySelector('#o-score').textContent,
            ties: document.querySelector('#ties').textContent
        }
    };

    localStorage.setItem('tictactoe_state', JSON.stringify(gameState));
}

function loadGameState() {
    const savedData = localStorage.getItem('tictactoe_state');
    if (!savedData) return; 

    const gameState = JSON.parse(savedData);

    P1 = gameState.P1;
    P2 = gameState.P2;
    CPU = gameState.CPU;
    vsCPU = gameState.vsCPU;
    vsPlayer = gameState.vsPlayer;
    turn = gameState.turn;

    const newGameDiv = document.querySelector('.new-game');
    const gameDiv = document.querySelector('.game');
    
    newGameDiv.classList.add('hidden');
    gameDiv.classList.remove('hidden');

    document.querySelector('#x-score').textContent = gameState.scores.x;
    document.querySelector('#o-score').textContent = gameState.scores.o;
    document.querySelector('#ties').textContent = gameState.scores.ties;
    
    updateScoreLabels();

    Object.keys(gameState.boardState).forEach(cellId => {
        const cell = document.getElementById(cellId);
        const mark = gameState.boardState[cellId];

        if (mark && cell) {
            cell.classList.add('board__cell--active');
            const imgMark = document.createElement('IMG');
            imgMark.src = (mark === "X") ? "assets/icon-x.svg" : "assets/icon-o.svg";
            cell.appendChild(imgMark);
        }
    });

    updateIconTurn();

    if (vsCPU && turn === CPU) {
        executeCPUMove();
    }
}

function clearGameState() {
    localStorage.removeItem('tictactoe_state');
}

function updateScoreLabels(){
    const XPlayerText = document.querySelector('#x-player');
    const OPlayerText = document.querySelector('#o-player');

    if(vsCPU){
        if(P1 == "X"){
            XPlayerText.textContent = "YOU";
            OPlayerText.textContent = "CPU";
        }else{
            XPlayerText.textContent = "CPU";
            OPlayerText.textContent = "YOU";
        }
    }

    if(vsPlayer){
        if(P1 == "X"){
            XPlayerText.textContent = "P1";
            OPlayerText.textContent = "P2";
        }else{
            XPlayerText.textContent = "P2";
            OPlayerText.textContent = "P1";
        }
    }

}

function getBoardContext() {
    const boardState = {};
    
    for (let i = 1; i <= 9; i++) {
        const cellId = `cell-${i}`;
        const cell = document.getElementById(cellId);
        const img = cell.querySelector('img');

        if (img) {
            if (img.src.includes('icon-x.svg')) {
                boardState[cellId] = "X";
            } else if (img.src.includes('icon-o.svg')) {
                boardState[cellId] = "O";
            } else {
                boardState[cellId] = ""; 
            }
        } else {
            boardState[cellId] = ""; 
        }
    }

    return {
        boardState: boardState,
        cpuMark: CPU 
    };
}

async function askLocalCPU(boardContext) {
    //const url = "http://localhost:3000/api/tictactoe-cpu";  //LOCAL
    const url = "/api/tictactoe-cpu";  //NETLIFY

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ boardContext: boardContext }) 
        });

        if (!response.ok) {
            throw new Error(`Error en el servidor local: ${response.statusText}`);
        }

        const data = await response.json();
        return data.cellSelected; 
    } catch (error) {
        console.error("Hubo un error al conectar con el servidor de la CPU:", error);
        return null;
    }
}

async function executeCPUMove() {

    isCpuThinking = true;

    const turnText = document.querySelector('.game__turn p');
    const turnContainer = document.querySelector('.game__turn');

    if (turnText) turnText.textContent = "THINKING...";
    if (turnContainer) turnContainer.classList.add('game__turn--thinking'); 
    
    const context = getBoardContext();
    const celdaElegida = await askLocalCPU(context);

    isCpuThinking = false;
    if (turnText) turnText.textContent = "TURN";
    if (turnContainer) turnContainer.classList.remove('game__turn--thinking');

    if (!celdaElegida) {
        console.error("La CPU no pudo decidir un movimiento.");
        return;
    }

    const cell = document.getElementById(celdaElegida);

    if (cell && !cell.classList.contains('board__cell--active')) {
        
        const imgMark = document.createElement('IMG');
        const XImg = "assets/icon-x.svg";
        const OImg = "assets/icon-o.svg";

        if (turn === "X") {
            imgMark.src = XImg;
        } else {
            imgMark.src = OImg;
        }

        cell.classList.add('board__cell--active');
        cell.appendChild(imgMark);

        const status = checkGameStatus();
        updateScores(status);

        if (status) {
            if (status === "TIED") {
                tied();
            } else {
                winLoss(status);
            }
            return; 
        }

        turn = (turn === "X") ? "O" : "X";
        updateIconTurn();
        saveGameState();
    }
}

function checkGameStatus() {

    for (const combination of WINNING_COMBINATIONS) {
        const cell1 = document.getElementById(combination[0]);
        const cell2 = document.getElementById(combination[1]);
        const cell3 = document.getElementById(combination[2]);

        
        const img1 = cell1.querySelector('img');
        const img2 = cell2.querySelector('img');
        const img3 = cell3.querySelector('img');

        if (img1 && img2 && img3) {
            if (img1.src.includes('icon-x.svg') && img2.src.includes('icon-x.svg') && img3.src.includes('icon-x.svg')) {
                
                cell1.classList.add('board__cell--Xwinner');
                cell2.classList.add('board__cell--Xwinner');
                cell3.classList.add('board__cell--Xwinner');

                return "X"; 
            }
            if (img1.src.includes('icon-o.svg') && img2.src.includes('icon-o.svg') && img3.src.includes('icon-o.svg')) {
                
                cell1.classList.add('board__cell--Owinner');
                cell2.classList.add('board__cell--Owinner');
                cell3.classList.add('board__cell--Owinner');

                return "O"; 
            }
        }
    }

    const activeCells = document.querySelectorAll('.board__cell--active');
    if (activeCells.length === 9) {
        return "TIED";
    }

    return null;
}

function newGame(){
    const buttons = document.querySelectorAll('.new-game__button');

    const newGameDiv = document.querySelector('.new-game');
    const gameDiv = document.querySelector('.game');
    

    buttons.forEach(button => {
        button.addEventListener('click', function(){
            const mark = document.querySelector('.new-game__mark--active').id;
            const XPlayerText = document.querySelector('#x-player');
            const OPlayerText = document.querySelector('#o-player');
            
            switch(button.id){
                case "vsCPU":

                    vsCPU = true;
                    vsPlayer = false;

                    if(mark == "XMark"){
                        XPlayerText.textContent = "YOU";
                        OPlayerText.textContent = "CPU";

                        P1 = "X";
                        CPU = "O";

                    }else if (mark == "OMark"){
                        XPlayerText.textContent = "CPU";
                        OPlayerText.textContent = "YOU";

                        P1 = "O";
                        CPU = "X";
                    }

                    break;
                case "vsPlayer":

                    vsPlayer = true;
                    vsCPU = false;

                    if(mark == "XMark"){
                        XPlayerText.textContent = "P1";
                        OPlayerText.textContent = "P2";

                        P1 = "X";
                        P2 = "O";

                    }else if (mark == "OMark"){
                        XPlayerText.textContent = "P2";
                        OPlayerText.textContent = "P1";

                        P1 = "O";
                        P2 = "X";
                    }

                    break;
            }

            newGameDiv.classList.add('hidden');
            gameDiv.classList.remove('hidden');

            turn = "X";
            updateIconTurn();
            saveGameState();

            if(vsCPU && CPU == "X"){
                executeCPUMove();
            }

        });
    });
}

function updateIconTurn(){
    const turnImg = document.querySelector('.game__turn--image');

    const XImg = "assets/icon-x.svg";
    const OImg = "assets/icon-o.svg"

    switch(turn){
        case "X":
            turnImg.src = XImg;
            break;
        case "O":
            turnImg.src = OImg;
            break;
    }

}

function selectMark(){
    const buttons = document.querySelectorAll('.new-game__mark');

    buttons.forEach(item => {
        item.addEventListener('click', function(){
            buttons.forEach(t => t.classList.remove('new-game__mark--active'));
            item.classList.add('new-game__mark--active');
        });
    });
}

function restart(){
    const restartBtn = document.querySelector('.game__restart');

    const restartNOBtn = document.querySelector('.restart__no');
    const restartYESBtn = document.querySelector('.restart__yes');

    const restartDiv = document.querySelector('.restart');

    restartBtn.addEventListener('click', function(){
        restartDiv.classList.add('is-active');
    });

    restartNOBtn.addEventListener('click', function(){
        restartDiv.classList.remove('is-active');
    });

    restartYESBtn.addEventListener('click', function(){
        const boardCell = document.querySelectorAll('.board__cell--active');

        boardCell.forEach(cell => {
            cell.innerHTML = '';
            cell.classList.remove('board__cell--active');
        });

        turn = "X";
        updateIconTurn();
        saveGameState()

        restartDiv.classList.remove('is-active');

        if(vsCPU && CPU == "X"){
            executeCPUMove();
        }
    });
}

function tied(){
    const tiedDiv = document.querySelector('.tied');
    tiedDiv.classList.add('is-active')
}

function winLoss(winner){

    const winLossDiv = document.querySelector('.win-loss');
    winLossDiv.classList.add('is-active');

    const winnerText = document.querySelector('.win-loss__winner');
    const winnerImg = document.querySelector('.win-loss__winner-mark');
    const textColor = document.querySelector('.win-loss__takes-text');

    if(vsCPU){

        if(winner == P1){
            winnerText.textContent = "YOU WON!";
        }else{
            winnerText.textContent = "OH NO, YOU LOST...";
        }

    }else if(vsPlayer){

        if(winner == P1){
            winnerText.textContent = "PLAYER 1 WINS!";
        }else if(winner == P2){
            winnerText.textContent = "PLAYER 2 WINS!";
        }

    }

    if(winner == "X"){
        winnerImg.src = "assets/icon-x.svg";

        textColor.classList.remove('win-loss__takes-text--o');
        textColor.classList.add('win-loss__takes-text--x');

    }else if( winner == "O"){
        winnerImg.src = "assets/icon-o.svg";

        textColor.classList.remove('win-loss__takes-text--x');
        textColor.classList.add('win-loss__takes-text--o');
    }

}

function quit(){

    const quitBtn = document.querySelectorAll('.win-loss__quit');

    const xScore = document.querySelector('#x-score');
    const oScore = document.querySelector('#o-score');
    const tiedScore = document.querySelector('#ties');

    quitBtn.forEach(quit =>{
        quit.addEventListener('click', function(){
            const overlay = document.querySelector('.is-active');
            overlay.classList.remove('is-active')

            const game = document.querySelector('.game');
            game.classList.add('hidden');
            
            const newgame = document.querySelector('.new-game');
            newgame.classList.remove('hidden');

            const boardCell = document.querySelectorAll('.board__cell--active');

            boardCell.forEach(cell => {
                cell.innerHTML = '';
                cell.classList.remove('board__cell--active');
                cell.classList.remove('board__cell--Xwinner');
                cell.classList.remove('board__cell--Owinner');
            });

            P1 = "";
            P2 = "";
            CPU = "";

            vsCPU = false;
            vsPlayer = false;

            turn = "";

            xScore.textContent = "0";
            oScore.textContent = "0";
            tiedScore.textContent = "0";

            clearGameState()
        });
    });

    
}

function cleanBoard(){
    const boardCell = document.querySelectorAll('.board__cell');

    boardCell.forEach(cell => {
        cell.innerHTML = '';
        cell.classList.remove('board__cell--active');
        cell.classList.remove('board__cell--Xwinner');
        cell.classList.remove('board__cell--Owinner');
    });

    turn = "X";
    updateIconTurn();
}

function updateScores(winner){
    const xScore = document.querySelector('#x-score');
    const oScore = document.querySelector('#o-score');
    const tiedScore = document.querySelector('#ties');

    switch(winner){
        case "X":
            var score = parseInt(xScore.textContent);
            score++;
            xScore.textContent = score;
            break;

        case "O":
            var score = parseInt(oScore.textContent);
            score++;
            oScore.textContent = score;
            break;

        case "TIED":
            var score = parseInt(tiedScore.textContent);
            score++;
            tiedScore.textContent = score;
            break;
    }
    

}   

function nextRound(){
    const nextBtn = document.querySelectorAll('.win-loss__next');

    nextBtn.forEach(next =>{
        next.addEventListener('click', function(){
            const overlay = document.querySelector('.is-active');
            overlay.classList.remove('is-active')

            cleanBoard();

            if(vsCPU && CPU == "X"){
                executeCPUMove();
            }
        });
    });
    
}

