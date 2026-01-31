class SnakeGame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20; // Size of each grid square
        this.tileCount = this.canvas.width / this.gridSize;

        // Game State
        this.snake = [];
        this.food = { x: 15, y: 15 };
        this.velocity = { x: 0, y: 0 };
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.gameInterval = null;
        this.isGameRunning = false;

        // UI Elements
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('high-score');
        this.startScreen = document.getElementById('start-screen');
        this.gameOverScreen = document.getElementById('game-over-screen');
        this.finalScoreElement = document.getElementById('final-score');
        this.startBtn = document.getElementById('start-btn');
        this.restartBtn = document.getElementById('restart-btn');

        // Audio (Optional Placeholder)
        // this.eatSound = new Audio('eat.mp3');

        this.init();
    }

    init() {
        this.highScoreElement.textContent = this.highScore;

        document.addEventListener('keydown', this.handleInput.bind(this));
        this.startBtn.addEventListener('click', () => this.startGame());
        this.restartBtn.addEventListener('click', () => this.startGame());

        // Initial draw
        this.resetGame();
        this.draw();
    }

    resetGame() {
        this.snake = [
            { x: 10, y: 10 },
            { x: 10, y: 11 },
            { x: 10, y: 12 }
        ];
        this.velocity = { x: 0, y: -1 }; // Start moving up
        this.score = 0;
        this.updateScore();
        this.placeFood();
    }

    startGame() {
        if (this.isGameRunning) return;

        this.resetGame();
        this.isGameRunning = true;
        this.startScreen.classList.remove('active');
        this.gameOverScreen.classList.remove('active');

        // Game Loop
        this.gameInterval = setInterval(() => this.update(), 100); // 10 FPS
    }

    gameOver() {
        this.isGameRunning = false;
        clearInterval(this.gameInterval);

        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
            this.highScoreElement.textContent = this.highScore;
        }

        this.finalScoreElement.textContent = this.score;
        this.gameOverScreen.classList.add('active');
    }

    update() {
        const head = {
            x: this.snake[0].x + this.velocity.x,
            y: this.snake[0].y + this.velocity.y
        };

        // Check Wall Collision
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver();
            return;
        }

        // Check Self Collision
        for (let i = 0; i < this.snake.length; i++) {
            if (head.x === this.snake[i].x && head.y === this.snake[i].y) {
                this.gameOver();
                return;
            }
        }

        this.snake.unshift(head); // Add new head

        // Check Food Collision
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.updateScore();
            this.placeFood();
            // Don't pop - snake grows
        } else {
            this.snake.pop(); // Remove tail
        }

        this.draw();
    }

    draw() {
        // Clear Canvas
        this.ctx.fillStyle = '#0a0a12'; // Maintain background
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Grid (Optional, handled by CSS mostly but can add here if needed)

        // Draw Food
        this.ctx.fillStyle = '#ff0055';
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = '#ff0055';
        this.ctx.beginPath();
        this.ctx.arc(
            (this.food.x * this.gridSize) + (this.gridSize / 2),
            (this.food.y * this.gridSize) + (this.gridSize / 2),
            this.gridSize / 2 - 2,
            0, Math.PI * 2
        );
        this.ctx.fill();
        this.ctx.shadowBlur = 0; // Reset shadow

        // Draw Snake
        this.ctx.fillStyle = '#00ff88';
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = '#00ff88';

        this.snake.forEach((part, index) => {
            // Head is slightly different color or brightness?
            if (index === 0) {
                this.ctx.fillStyle = '#ccffdd';
            } else {
                this.ctx.fillStyle = '#00ff88';
            }

            this.ctx.fillRect(
                part.x * this.gridSize + 1,
                part.y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2
            );
        });

        this.ctx.shadowBlur = 0;
    }

    placeFood() {
        // Random position ensuring not on snake body
        let validPosition = false;
        while (!validPosition) {
            this.food.x = Math.floor(Math.random() * this.tileCount);
            this.food.y = Math.floor(Math.random() * this.tileCount);

            validPosition = true;
            for (let part of this.snake) {
                if (part.x === this.food.x && part.y === this.food.y) {
                    validPosition = false;
                    break;
                }
            }
        }
    }

    handleInput(event) {
        if (!this.isGameRunning) return;

        const key = event.key;

        // Prevent reversing directly
        if ((key === 'ArrowUp' || key === 'w') && this.velocity.y === 0) {
            this.velocity = { x: 0, y: -1 };
        } else if ((key === 'ArrowDown' || key === 's') && this.velocity.y === 0) {
            this.velocity = { x: 0, y: 1 };
        } else if ((key === 'ArrowLeft' || key === 'a') && this.velocity.x === 0) {
            this.velocity = { x: -1, y: 0 };
        } else if ((key === 'ArrowRight' || key === 'd') && this.velocity.x === 0) {
            this.velocity = { x: 1, y: 0 };
        }
    }

    updateScore() {
        this.scoreElement.textContent = this.score;
    }
}

// Initialize Game
window.onload = () => {
    const game = new SnakeGame('gameCanvas');
};
