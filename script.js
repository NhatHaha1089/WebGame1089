// Lấy canvas và context
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Lấy các phần tử UI
const hud = document.getElementById("hud");
const centerMsg = document.getElementById("centerMsg");
const cmTitle = document.getElementById("cmTitle");
const cmSub = document.getElementById("cmSub");

// Lấy các nút điều khiển
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

// Cấu hình game
let gameSpeed = 4;
let gravity = 0.4;
let jumpForce = 10;
let score = 0;
let obstacles = [];
let frame = 0;
let spawnInterval = 120;

// Trạng thái game
let gameOver = false;
let gameStarted = false; // Game đã bắt đầu chưa?
let isPaused = false;   // Game có đang tạm dừng?

// Khủng long
const dino = {
    x: 50,
    y: canvas.height - 20 - 40, // Đặt sẵn vị trí ban đầu
    width: 40,
    height: 40,
    dy: 0,
    grounded: true,
    jump() {
        if (this.grounded && !gameOver && !isPaused) {
            this.dy = -jumpForce;
            this.grounded = false;
        }
    },
    update() {
        this.dy += gravity;
        this.y += this.dy;

        if (this.y + this.height >= canvas.height - 20) {
            this.y = canvas.height - 20 - this.height;
            this.dy = 0;
            this.grounded = true;
        }
    },
    draw() {
        ctx.fillStyle = "#111"; // Màu dino từ CSS var(--dino)
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
};

// Chướng ngại vật
class Obstacle {
    constructor() {
        this.width = 20 + Math.random() * 20;
        this.height = 30 + Math.random() * 30;
        this.x = canvas.width;
        this.y = canvas.height - 20 - this.height;
        this.color = "#111"; // Màu vật cản
    }
    update() {
        this.x -= gameSpeed;
    }
    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

// === CÁC HÀM ĐIỀU KHIỂN GAME ===

// Bắt đầu game (hoặc chơi lại)
function startGame() {
    gameStarted = true;
    isPaused = false;
    gameOver = false;
    resetGame(); // Reset tất cả biến

    // Cập nhật UI
    startBtn.style.display = "none";
    pauseBtn.style.display = "inline-block";
    restartBtn.style.display = "none";
    pauseBtn.textContent = "⏸️ Tạm dừng";
    pauseBtn.classList.remove("resume");
    centerMsg.style.display = "none";

    loop(); // Bắt đầu vòng lặp game
}

// Tạm dừng / Tiếp tục
function togglePause() {
    if (!gameStarted || gameOver) return; // Không làm gì nếu game chưa bắt đầu hoặc đã kết thúc

    isPaused = !isPaused; // Đảo trạng thái

    if (isPaused) {
        // Cập nhật UI khi tạm dừng
        pauseBtn.textContent = "▶️ Tiếp tục";
        pauseBtn.classList.add("resume");
        showCenterMessage("Đã Tạm Dừng", "Nhấn P hoặc nút để tiếp tục");
    } else {
        // Cập nhật UI khi tiếp tục
        pauseBtn.textContent = "⏸️ Tạm dừng";
        pauseBtn.classList.remove("resume");
        centerMsg.style.display = "none";
        
        // Khởi động lại vòng lặp
        loop();
    }
}

// Hàm reset (chỉ reset biến, không chạy game)
function resetGame() {
    score = 0;
    gameSpeed = 4;
    spawnInterval = 120;
    obstacles = [];
    dino.y = canvas.height - 20 - dino.height;
    dino.dy = 0;
    dino.grounded = true;
    frame = 0;
    
    // Reset điểm trên HUD
    hud.textContent = "Điểm: 0";
}

// === CÁC HÀM VẼ ===

// Vẽ mặt đất
function drawGround() {
    ctx.fillStyle = "#1b1b1b"; // Màu đất từ CSS var(--ground)
    ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
}

// Hiển thị thông báo ở giữa
function showCenterMessage(title, subtext) {
    cmTitle.textContent = title;
    cmSub.innerHTML = subtext; // Dùng innerHTML để render <br/>
    centerMsg.style.display = "block";
}

// Vẽ trạng thái ban đầu (trước khi nhấn "Bắt đầu")
function drawInitialState() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGround();
    dino.draw(); // Vẽ khủng long ở vị trí chờ
    showCenterMessage("Game Khủng Long", "Nhấn Bắt Đầu để chơi");
}

// === VÒNG LẶP GAME CHÍNH ===
function loop() {
    // Dừng vòng lặp nếu Tạm dừng, Game Over, hoặc chưa Bắt đầu
    if (isPaused || !gameStarted || gameOver) {
        return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGround();

    // Cập nhật khủng long
    dino.update();
    dino.draw();

    // Sinh chướng ngại vật
    if (frame % Math.floor(spawnInterval) === 0) {
        obstacles.push(new Obstacle());
    }

    // Cập nhật chướng ngại vật
    obstacles.forEach((ob, i) => {
        ob.update();
        ob.draw();

        // Kiểm tra va chạm
        if (
            dino.x < ob.x + ob.width &&
            dino.x + dino.width > ob.x &&
            dino.y < ob.y + ob.height &&
            dino.y + dino.height > ob.y
        ) {
            gameOver = true;
            gameStarted = false; // Dừng game
            showCenterMessage("Game Over", "Nhấn R hoặc nút Chơi Lại");
            // Cập nhật UI nút
            pauseBtn.style.display = "none";
            restartBtn.style.display = "inline-block";
        }

        // Xóa vật đã qua khỏi màn
        if (ob.x + ob.width < 0) {
            obstacles.splice(i, 1);
            score++;
            hud.textContent = "Điểm: " + score; // Cập nhật điểm
        }
    });

    // Tăng tốc độ dần dần
    if (frame % 60 === 0 && gameSpeed < 15) {
        gameSpeed += 0.05;
    }

    // Giảm dần khoảng cách giữa các vật cản
    if (frame % 180 === 0 && spawnInterval > 45) {
        spawnInterval -= 3;
    }

    frame++;
    
    // Tiếp tục vòng lặp nếu game vẫn đang chạy
    if (!gameOver) {
        requestAnimationFrame(loop);
    }
}

// === LẮNG NGHE SỰ KIỆN ===

// Sự kiện bàn phím
document.addEventListener("keydown", e => {
    // Phím P: Tạm dừng / Tiếp tục
    if (e.code === "KeyP") {
        togglePause();
    }
    
    // Phím R: Chơi lại (khi game over)
    if (e.code === "KeyR" && (gameOver || !gameStarted)) {
        startGame();
    }
    
    // Phím Space / Mũi tên lên: Nhảy hoặc Bắt đầu
    if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault(); // Ngăn cuộn trang
        if (!gameStarted) {
            startGame();
        } else if (gameOver) {
            startGame();
        } else {
            dino.jump();
        }
    }
});

// Sự kiện click chuột
startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", togglePause);
restartBtn.addEventListener("click", startGame);

// Sự kiện chạm (Mobile)
canvas.addEventListener("touchstart", (e) => {
    e.preventDefault(); // Ngăn cuộn
    if (!gameStarted) {
        startGame();
    } else if (gameOver) {
        startGame();
    } else {
        dino.jump();
    }
});

// Bắt đầu game ở trạng thái chờ
drawInitialState();