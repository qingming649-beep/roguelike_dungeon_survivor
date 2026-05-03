class DungeonSurvivor {
    constructor() {
        this.gameBoard = document.getElementById('gameBoard');
        this.levelElement = document.getElementById('level');
        this.scoreElement = document.getElementById('score');
        this.healthElement = document.getElementById('health');
        this.gameOverElement = document.getElementById('gameOver');
        this.levelUpElement = document.getElementById('levelUp');
        this.restartBtn = document.getElementById('restartBtn');
        this.finalScoreElement = document.getElementById('finalScore');
        this.finalLevelElement = document.getElementById('finalLevel');
        this.nextLevelElement = document.getElementById('nextLevel');
        
        this.gridWidth = 15;
        this.gridHeight = 11;
        this.level = 1;
        this.score = 0;
        this.health = 100;
        this.isGameOver = false;
        this.isLevelUp = false;
        
        this.grid = [];
        this.player = { x: 1, y: 1 };
        this.monsters = [];
        this.coins = [];
        this.exit = { x: 0, y: 0 };
        
        this.CELL_TYPES = {
            FLOOR: 'floor',
            WALL: 'wall',
            PLAYER: 'player',
            MONSTER: 'monster',
            COIN: 'coin',
            EXIT: 'exit'
        };
        
        this.CELL_SYMBOLS = {
            floor: '',
            wall: '█',
            player: '●',
            monster: '◆',
            coin: '●',
            exit: '★'
        };
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.startGame();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        this.restartBtn.addEventListener('click', () => this.restartGame());
    }
    
    handleKeyPress(e) {
        if (this.isGameOver || this.isLevelUp) return;
        
        let dx = 0;
        let dy = 0;
        
        switch(e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                dy = -1;
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                dy = 1;
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                dx = -1;
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                dx = 1;
                break;
            default:
                return;
        }
        
        e.preventDefault();
        this.movePlayer(dx, dy);
    }
    
    startGame() {
        this.level = 1;
        this.score = 0;
        this.health = 100;
        this.isGameOver = false;
        this.updateStats();
        this.generateLevel();
        this.render();
    }
    
    restartGame() {
        this.gameOverElement.classList.add('hidden');
        this.startGame();
    }
    
    generateLevel() {
        this.monsters = [];
        this.coins = [];
        this.grid = [];
        
        for (let y = 0; y < this.gridHeight; y++) {
            this.grid[y] = [];
            for (let x = 0; x < this.gridWidth; x++) {
                this.grid[y][x] = this.CELL_TYPES.WALL;
            }
        }
        
        this.generateRoomsAndCorridors();
        
        this.player = { x: 1, y: 1 };
        this.grid[this.player.y][this.player.x] = this.CELL_TYPES.PLAYER;
        
        this.findValidPosition((x, y) => {
            this.exit = { x, y };
            this.grid[y][x] = this.CELL_TYPES.EXIT;
        }, this.player);
        
        const monsterCount = Math.min(3 + this.level, 10);
        for (let i = 0; i < monsterCount; i++) {
            this.findValidPosition((x, y) => {
                this.monsters.push({ x, y });
                this.grid[y][x] = this.CELL_TYPES.MONSTER;
            }, this.player, this.exit);
        }
        
        const coinCount = Math.min(5 + this.level * 2, 20);
        for (let i = 0; i < coinCount; i++) {
            this.findValidPosition((x, y) => {
                this.coins.push({ x, y });
                this.grid[y][x] = this.CELL_TYPES.COIN;
            }, this.player, this.exit, ...this.monsters);
        }
    }
    
    generateRoomsAndCorridors() {
        for (let y = 1; y < this.gridHeight - 1; y++) {
            for (let x = 1; x < this.gridWidth - 1; x++) {
                this.grid[y][x] = this.CELL_TYPES.FLOOR;
            }
        }
        
        const wallCount = Math.min(10 + this.level * 5, 40);
        for (let i = 0; i < wallCount; i++) {
            const x = Math.floor(Math.random() * (this.gridWidth - 2)) + 1;
            const y = Math.floor(Math.random() * (this.gridHeight - 2)) + 1;
            
            if ((x === 1 && y === 1) || (x === 2 && y === 1) || (x === 1 && y === 2)) continue;
            if (x === this.gridWidth - 2 && y === this.gridHeight - 2) continue;
            
            this.grid[y][x] = this.CELL_TYPES.WALL;
        }
    }
    
    findValidPosition(callback, ...excludePositions) {
        let attempts = 0;
        while (attempts < 1000) {
            const x = Math.floor(Math.random() * (this.gridWidth - 2)) + 1;
            const y = Math.floor(Math.random() * (this.gridHeight - 2)) + 1;
            
            if (this.grid[y][x] === this.CELL_TYPES.FLOOR) {
                let isExcluded = false;
                for (const pos of excludePositions) {
                    if (pos.x === x && pos.y === y) {
                        isExcluded = true;
                        break;
                    }
                }
                
                if (!isExcluded) {
                    callback(x, y);
                    return;
                }
            }
            attempts++;
        }
        
        for (let y = 1; y < this.gridHeight - 1; y++) {
            for (let x = 1; x < this.gridWidth - 1; x++) {
                if (this.grid[y][x] === this.CELL_TYPES.FLOOR) {
                    let isExcluded = false;
                    for (const pos of excludePositions) {
                        if (pos.x === x && pos.y === y) {
                            isExcluded = true;
                            break;
                        }
                    }
                    
                    if (!isExcluded) {
                        callback(x, y);
                        return;
                    }
                }
            }
        }
    }
    
    movePlayer(dx, dy) {
        const newX = this.player.x + dx;
        const newY = this.player.y + dy;
        
        if (newX < 0 || newX >= this.gridWidth || newY < 0 || newY >= this.gridHeight) {
            return;
        }
        
        if (this.grid[newY][newX] === this.CELL_TYPES.WALL) {
            return;
        }
        
        this.grid[this.player.y][this.player.x] = this.CELL_TYPES.FLOOR;
        this.player.x = newX;
        this.player.y = newY;
        
        this.checkCollisions();
        
        if (!this.isGameOver && !this.isLevelUp) {
            this.grid[this.player.y][this.player.x] = this.CELL_TYPES.PLAYER;
            this.moveMonsters();
            this.render();
        }
    }
    
    checkCollisions() {
        for (let i = this.monsters.length - 1; i >= 0; i--) {
            const monster = this.monsters[i];
            if (monster.x === this.player.x && monster.y === this.player.y) {
                this.health -= 20;
                this.monsters.splice(i, 1);
                this.updateStats();
                
                if (this.health <= 0) {
                    this.gameOver();
                    return;
                }
            }
        }
        
        for (let i = this.coins.length - 1; i >= 0; i--) {
            const coin = this.coins[i];
            if (coin.x === this.player.x && coin.y === this.player.y) {
                this.score += 10;
                this.coins.splice(i, 1);
                this.updateStats();
            }
        }
        
        if (this.player.x === this.exit.x && this.player.y === this.exit.y) {
            this.levelUp();
        }
    }
    
    moveMonsters() {
        for (const monster of this.monsters) {
            const dx = this.player.x - monster.x;
            const dy = this.player.y - monster.y;
            
            let moveX = 0;
            let moveY = 0;
            
            if (Math.abs(dx) > Math.abs(dy)) {
                moveX = dx > 0 ? 1 : -1;
            } else if (Math.abs(dy) > 0) {
                moveY = dy > 0 ? 1 : -1;
            }
            
            const newX = monster.x + moveX;
            const newY = monster.y + moveY;
            
            if (newX >= 0 && newX < this.gridWidth && newY >= 0 && newY < this.gridHeight) {
                const targetCell = this.grid[newY][newX];
                if (targetCell === this.CELL_TYPES.FLOOR || targetCell === this.CELL_TYPES.PLAYER) {
                    if (this.grid[monster.y][monster.x] === this.CELL_TYPES.MONSTER) {
                        this.grid[monster.y][monster.x] = this.CELL_TYPES.FLOOR;
                    }
                    
                    monster.x = newX;
                    monster.y = newY;
                    
                    if (targetCell === this.CELL_TYPES.PLAYER) {
                        this.health -= 20;
                        this.updateStats();
                        
                        const monsterIndex = this.monsters.indexOf(monster);
                        if (monsterIndex > -1) {
                            this.monsters.splice(monsterIndex, 1);
                        }
                        
                        if (this.health <= 0) {
                            this.gameOver();
                            return;
                        }
                        
                        continue;
                    }
                    
                    this.grid[monster.y][monster.x] = this.CELL_TYPES.MONSTER;
                }
            }
        }
    }
    
    updateStats() {
        this.levelElement.textContent = this.level;
        this.scoreElement.textContent = this.score;
        this.healthElement.textContent = this.health;
    }
    
    levelUp() {
        this.isLevelUp = true;
        this.nextLevelElement.textContent = this.level + 1;
        this.levelUpElement.classList.remove('hidden');
        
        setTimeout(() => {
            this.level++;
            this.isLevelUp = false;
            this.levelUpElement.classList.add('hidden');
            this.generateLevel();
            this.render();
        }, 2000);
    }
    
    gameOver() {
        this.isGameOver = true;
        this.finalScoreElement.textContent = this.score;
        this.finalLevelElement.textContent = this.level;
        this.gameOverElement.classList.remove('hidden');
    }
    
    render() {
        this.gameBoard.innerHTML = '';
        this.gameBoard.style.gridTemplateColumns = `repeat(${this.gridWidth}, 30px)`;
        this.gameBoard.style.gridTemplateRows = `repeat(${this.gridHeight}, 30px)`;
        
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const cell = document.createElement('div');
                cell.className = `cell ${this.grid[y][x]}`;
                cell.textContent = this.CELL_SYMBOLS[this.grid[y][x]];
                this.gameBoard.appendChild(cell);
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new DungeonSurvivor();
});