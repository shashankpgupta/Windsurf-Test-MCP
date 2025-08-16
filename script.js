class TicTacToeGame {
    constructor() {
        this.board = ['', '', '', '', '', '', '', '', ''];
        this.currentPlayer = 'X';
        this.gameActive = true;
        this.gameStats = this.loadStats();
        this.gameHistory = this.loadHistory();
        
        this.initializeGame();
        this.updateStatsDisplay();
        this.updateHistoryDisplay();
    }

    initializeGame() {
        // Get DOM elements
        this.cells = document.querySelectorAll('.cell');
        this.currentPlayerElement = document.getElementById('current-player');
        this.gameStatusElement = document.getElementById('game-status');
        this.resetBtn = document.getElementById('reset-btn');
        this.newGameBtn = document.getElementById('new-game-btn');
        this.clearStatsBtn = document.getElementById('clear-stats-btn');
        this.clearHistoryBtn = document.getElementById('clear-history-btn');

        // Add event listeners
        this.cells.forEach(cell => {
            cell.addEventListener('click', (e) => this.handleCellClick(e));
        });

        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.newGameBtn.addEventListener('click', () => this.newGame());
        this.clearStatsBtn.addEventListener('click', () => this.clearStats());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        this.updateDisplay();
    }

    handleCellClick(e) {
        const cellIndex = parseInt(e.target.getAttribute('data-index'));
        
        if (this.board[cellIndex] !== '' || !this.gameActive) {
            return;
        }

        this.makeMove(cellIndex);
    }

    makeMove(cellIndex) {
        this.board[cellIndex] = this.currentPlayer;
        this.updateCellDisplay(cellIndex);
        
        if (this.checkWinner()) {
            this.endGame(`Player ${this.currentPlayer} Wins!`);
            this.updateStats(this.currentPlayer);
            this.addToHistory(`Player ${this.currentPlayer} won`);
        } else if (this.checkDraw()) {
            this.endGame("It's a Draw!");
            this.updateStats('draw');
            this.addToHistory("Game ended in a draw");
        } else {
            this.switchPlayer();
            this.updateDisplay();
        }
    }

    updateCellDisplay(cellIndex) {
        const cell = this.cells[cellIndex];
        cell.textContent = this.currentPlayer;
        cell.classList.add(this.currentPlayer.toLowerCase());
    }

    checkWinner() {
        const winningCombinations = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6] // Diagonals
        ];

        for (let combination of winningCombinations) {
            const [a, b, c] = combination;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                this.highlightWinningCells(combination);
                return true;
            }
        }
        return false;
    }

    highlightWinningCells(combination) {
        combination.forEach(index => {
            this.cells[index].classList.add('winning');
        });
    }

    checkDraw() {
        return this.board.every(cell => cell !== '');
    }

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
    }

    endGame(message) {
        this.gameActive = false;
        this.gameStatusElement.textContent = message;
        this.currentPlayerElement.textContent = 'Game Over';
    }

    updateDisplay() {
        if (this.gameActive) {
            this.currentPlayerElement.textContent = `Player ${this.currentPlayer}'s Turn`;
            this.gameStatusElement.textContent = '';
        }
    }

    resetGame() {
        this.board = ['', '', '', '', '', '', '', '', ''];
        this.currentPlayer = 'X';
        this.gameActive = true;
        
        this.cells.forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('x', 'o', 'winning');
        });
        
        this.updateDisplay();
    }

    newGame() {
        this.resetGame();
    }

    // Statistics Management
    updateStats(winner) {
        if (winner === 'X') {
            this.gameStats.xWins++;
        } else if (winner === 'O') {
            this.gameStats.oWins++;
        } else {
            this.gameStats.draws++;
        }
        this.gameStats.totalGames++;
        this.saveStats();
        this.updateStatsDisplay();
    }

    updateStatsDisplay() {
        document.getElementById('x-wins').textContent = this.gameStats.xWins;
        document.getElementById('o-wins').textContent = this.gameStats.oWins;
        document.getElementById('draws').textContent = this.gameStats.draws;
        document.getElementById('total-games').textContent = this.gameStats.totalGames;
    }

    clearStats() {
        if (confirm('Are you sure you want to clear all statistics?')) {
            this.gameStats = {
                xWins: 0,
                oWins: 0,
                draws: 0,
                totalGames: 0
            };
            this.saveStats();
            this.updateStatsDisplay();
        }
    }

    // History Management
    addToHistory(result) {
        const gameRecord = {
            result: result,
            date: new Date().toLocaleString(),
            gameNumber: this.gameStats.totalGames
        };
        
        this.gameHistory.unshift(gameRecord);
        
        // Keep only last 50 games
        if (this.gameHistory.length > 50) {
            this.gameHistory = this.gameHistory.slice(0, 50);
        }
        
        this.saveHistory();
        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        const historyContainer = document.getElementById('game-history');
        
        if (this.gameHistory.length === 0) {
            historyContainer.innerHTML = '<p class="no-history">No games played yet</p>';
            return;
        }

        const historyHTML = this.gameHistory.map(game => `
            <div class="history-item">
                <div class="game-result">Game #${game.gameNumber}: ${game.result}</div>
                <div class="game-date">${game.date}</div>
            </div>
        `).join('');

        historyContainer.innerHTML = historyHTML;
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear game history?')) {
            this.gameHistory = [];
            this.saveHistory();
            this.updateHistoryDisplay();
        }
    }

    // Local Storage Management
    saveStats() {
        localStorage.setItem('ticTacToeStats', JSON.stringify(this.gameStats));
    }

    loadStats() {
        const saved = localStorage.getItem('ticTacToeStats');
        return saved ? JSON.parse(saved) : {
            xWins: 0,
            oWins: 0,
            draws: 0,
            totalGames: 0
        };
    }

    saveHistory() {
        localStorage.setItem('ticTacToeHistory', JSON.stringify(this.gameHistory));
    }

    loadHistory() {
        const saved = localStorage.getItem('ticTacToeHistory');
        return saved ? JSON.parse(saved) : [];
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new TicTacToeGame();
});