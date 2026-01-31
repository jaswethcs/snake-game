class SnakeGame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 25; // Slightly larger for better shape visibility
        this.tileCount = Math.floor(this.canvas.width / this.gridSize);

        // Game State
        this.snake = [];
        this.food = { x: 15, y: 15, shape: 'square' };
        this.velocity = { x: 0, y: 0 };
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.gameTimeout = null;
        this.isGameRunning = false;

        // Shapes registry
        this.availableShapes = ['square', 'circle', 'triangle', 'diamond'];

        // UI Elements
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('high-score');
        this.startScreen = document.getElementById('start-screen');
        this.gameOverScreen = document.getElementById('game-over-screen');
        this.finalScoreElement = document.getElementById('final-score');
        this.startBtn = document.getElementById('start-btn');
        this.restartBtn = document.getElementById('restart-btn');

        this.init();
    }

    init() {
        this.highScoreElement.textContent = this.highScore;

        document.addEventListener('keydown', this.handleInput.bind(this));
        this.startBtn.addEventListener('click', () => this.startGame());
        this.restartBtn.addEventListener('click', () => this.startGame());

        // Initial setup
        this.resetGame();
        this.draw();
    }

    resetGame() {
        // Initial snake: Head + 2 body parts. 
        this.snake = [
            { x: 10, y: 10, shape: 'square' },
            { x: 10, y: 11, shape: 'square' },
            { x: 10, y: 12, shape: 'square' }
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

        // Start Game Loop
        this.gameLoop();
    }

    gameLoop() {
        if (!this.isGameRunning) return;

        this.update();

        // Calculate Speed
        // Default slow speed: 150ms
        // After score 100, speed up. 
        // Formula: 150 - (score - 100) * multiplier
        let delay = 150;
        if (this.score > 100) {
            // Cap minimum delay at 50ms so it's not impossible
            // Decrease by 2ms for every point over 100
            delay = Math.max(50, 150 - (this.score - 100) * 2);
        }

        this.gameTimeout = setTimeout(() => this.gameLoop(), delay);
    }

    gameOver() {
        this.isGameRunning = false;
        clearTimeout(this.gameTimeout);

        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
            this.highScoreElement.textContent = this.highScore;
        }

        this.finalScoreElement.textContent = this.score;
        this.gameOverScreen.classList.add('active');
    }

    update() {
        const headParams = this.snake[0];
        const newHead = {
            x: headParams.x + this.velocity.x,
            y: headParams.y + this.velocity.y,
            shape: headParams.shape // Head temporarily inherits shape
        };

        // Wraparound Logic
        if (newHead.x < 0) {
            newHead.x = this.tileCount - 1;
        } else if (newHead.x >= this.tileCount) {
            newHead.x = 0;
        }

        if (newHead.y < 0) {
            newHead.y = this.tileCount - 1;
        } else if (newHead.y >= this.tileCount) {
            newHead.y = 0;
        }

        // Removed Wall Collision Game Over check


        // Check Self Collision
        for (let i = 0; i < this.snake.length; i++) {
            if (newHead.x === this.snake[i].x && newHead.y === this.snake[i].y) {
                this.gameOver();
                return;
            }
        }

        const isEating = (newHead.x === this.food.x && newHead.y === this.food.y);

        // Determine shape and handle eating
        newHead.shape = isEating ? this.food.shape : 'square';

        this.snake.unshift(newHead);

        if (isEating) {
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
        this.ctx.fillStyle = '#0a0a12';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Food
        this.drawShape(this.food.x, this.food.y, this.food.shape, true);

        // Draw Snake
        this.snake.forEach((part, index) => {
            // Apply glow
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = '#00ff88';

            // Color differentiation
            const isHead = index === 0;
            const color = isHead ? '#ccffdd' : '#00ff88';

            this.drawShape(part.x, part.y, part.shape, false, color);
        });

        this.ctx.shadowBlur = 0;
    }

    drawShape(x, y, shape, isFood, colorOverride) {
        const cx = x * this.gridSize + this.gridSize / 2;
        const cy = y * this.gridSize + this.gridSize / 2;
        const size = this.gridSize / 2 - 2;

        this.ctx.fillStyle = colorOverride ? colorOverride : (isFood ? '#ff0055' : '#00ff88');
        if (isFood) this.ctx.shadowColor = '#ff0055';

        this.ctx.beginPath();

        switch (shape) {
            case 'circle':
                this.ctx.arc(cx, cy, size, 0, Math.PI * 2);
                break;
            case 'triangle':
                // Pointing up
                this.ctx.moveTo(cx, cy - size);
                this.ctx.lineTo(cx + size, cy + size);
                this.ctx.lineTo(cx - size, cy + size);
                this.ctx.closePath();
                break;
            case 'diamond':
                this.ctx.moveTo(cx, cy - size);
                this.ctx.lineTo(cx + size, cy);
                this.ctx.lineTo(cx, cy + size);
                this.ctx.lineTo(cx - size, cy);
                this.ctx.closePath();
                break;
            case 'square':
            default:
                this.ctx.rect(x * this.gridSize + 1, y * this.gridSize + 1, this.gridSize - 2, this.gridSize - 2);
                break;
        }

        this.ctx.fill();
    }

    placeFood() {
        let validPosition = false;
        while (!validPosition) {
            this.food.x = Math.floor(Math.random() * this.tileCount);
            this.food.y = Math.floor(Math.random() * this.tileCount);

            // Assign Random Shape
            this.food.shape = this.availableShapes[Math.floor(Math.random() * this.availableShapes.length)];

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
