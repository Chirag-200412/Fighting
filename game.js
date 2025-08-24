const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const restartBtn = document.getElementById("restartBtn");

class Magic {
  constructor(x, y, fromHero) {
    this.x = x;
    this.y = y;
    this.fromHero = fromHero;
    this.speed = fromHero ? 14 : 8;
    this.size = fromHero ? 18 : 20;
    this.life = 30;
    this.glowColor = fromHero ? "orange" : "cyan";
  }
  move() {
    this.x += this.fromHero ? this.speed : -this.speed;
    this.life--;
  }
  isDead() {
    return this.life <= 0;
  }
  draw() {
    for (let i = 0; i < 5; i++) {
      let alpha = ((5 - i) / 5) * (this.life / 30);
      if (alpha < 0) alpha = 0;
      ctx.fillStyle = `rgba(${this.fromHero ? 255 : 0},${
        this.fromHero ? 140 : 100
      },0,${alpha})`;
      ctx.shadowColor = this.glowColor;
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(
        this.x - i * 3,
        this.y - i * 3,
        this.size - i * 2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.shadowBlur = 20;
    ctx.fillStyle = this.glowColor;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  getBounds() {
    return { x: this.x, y: this.y, w: this.size, h: this.size };
  }
}

class Player {
  constructor(x, y, width, height, color) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
    this.health = 100;
    this.facingRight = true;
  }
  draw() {
    const gradient = ctx.createLinearGradient(
      this.x,
      this.y,
      this.x + this.width,
      this.y + this.height
    );
    gradient.addColorStop(0, this.color);
    gradient.addColorStop(1, "white");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(
      this.x + this.width / 2,
      this.y - this.height / 4 + this.width / 4,
      this.width / 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.fillStyle = gradient;
    ctx.fillRect(this.x + this.width / 4, this.y, this.width / 2, this.height);
    ctx.fillStyle = this.color;
    let armLength = this.width / 2;
    if (this.facingRight) {
      ctx.fillRect(
        this.x - armLength / 2,
        this.y + this.height / 4,
        armLength,
        8
      );
      ctx.fillRect(
        this.x + this.width / 2,
        this.y + this.height / 4,
        armLength,
        8
      );
    } else {
      ctx.fillRect(
        this.x - this.width / 2,
        this.y + this.height / 4,
        armLength,
        8
      );
      ctx.fillRect(
        this.x + this.width / 2,
        this.y + this.height / 4,
        armLength,
        8
      );
    }
    ctx.fillStyle = "darkred";
    ctx.fillRect(
      this.x + this.width / 4,
      this.y + this.height,
      this.width / 5,
      this.height / 2
    );
    ctx.fillRect(
      this.x + (this.width * 3) / 5,
      this.y + this.height,
      this.width / 5,
      this.height / 2
    );
    const healthGradient = ctx.createLinearGradient(
      this.x,
      this.y - 20,
      this.x + this.width,
      this.y - 20
    );
    healthGradient.addColorStop(0, "red");
    healthGradient.addColorStop(1, "green");
    ctx.fillStyle = "gray";
    ctx.fillRect(this.x, this.y - 20, this.width, 10);
    ctx.fillStyle = healthGradient;
    ctx.fillRect(this.x, this.y - 20, (this.width * this.health) / 100, 10);
    ctx.strokeStyle = "black";
    ctx.strokeRect(this.x, this.y - 20, this.width, 10);
  }
  getBounds() {
    return { x: this.x, y: this.y, w: this.width, h: this.height };
  }
}

let hero,
  enemy,
  magicList,
  keys,
  heroCooldown,
  enemyCooldown,
  enemyLeft,
  enemyRight,
  gameOver;
let heroScore = 0,
  enemyScore = 0,
  heroWins = 0,
  enemyWins = 0;

function initGame() {
  hero = new Player(50, 300, 40, 80, "green");
  enemy = new Player(700, 300, 40, 80, "red");
  magicList = [];
  keys = {};
  heroCooldown = 0;
  enemyCooldown = 0;
  enemyLeft = false;
  enemyRight = true;
  gameOver = false;
  restartBtn.style.display = "none";
  heroScore = 0;
  enemyScore = 0;
}

window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
});
window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});
restartBtn.addEventListener("click", initGame);

function checkCollision(a, b) {
  return (
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  );
}

function displayWinner(text) {
  ctx.fillStyle = "black";
  ctx.font = "50px Arial";
  ctx.textAlign = "center";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
}

function displayScore() {
  ctx.fillStyle = "black";
  ctx.font = "20px Arial";
  ctx.textAlign = "left";
  ctx.fillText(`Hero Wins: ${heroWins}`, 10, 30);
  ctx.fillText(`Enemy Wins: ${enemyWins}`, 10, 60);
}

function checkMatchWinner() {
  if (heroWins >= 3) {
    alert("Hero wins the tournament!");
    heroWins = 0;
    enemyWins = 0;
    initGame();
  } else if (enemyWins >= 3) {
    alert("Enemy wins the tournament!");
    heroWins = 0;
    enemyWins = 0;
    initGame();
  }
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const grd = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grd.addColorStop(0, "#a0c4f7");
  grd.addColorStop(1, "#d0e6f7");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (!gameOver) {
    if (keys["ArrowLeft"]) {
      hero.x -= 6;
      hero.facingRight = false;
    }
    if (keys["ArrowRight"]) {
      hero.x += 6;
      hero.facingRight = true;
    }
    if (keys["ArrowUp"]) hero.y -= 6;
    if (keys["ArrowDown"]) hero.y += 6;
    if (keys["Space"] && heroCooldown <= 0) {
      magicList.push(
        new Magic(hero.x + hero.width, hero.y + hero.height / 2 - 10, true)
      );
      heroCooldown = 20;
    }

    if (enemyLeft) enemy.x -= 3;
    else enemy.x += 3;
    if (enemy.x < 400) {
      enemyRight = true;
      enemyLeft = false;
    }
    if (enemy.x > 750) {
      enemyRight = false;
      enemyLeft = true;
    }
    enemy.facingRight = enemyRight;
    if (enemyCooldown <= 0 && Math.random() < 0.05) {
      magicList.push(
        new Magic(enemy.x, enemy.y + enemy.height / 2 - 10, false)
      );
      enemyCooldown = 50;
    }

    if (heroCooldown > 0) heroCooldown--;
    if (enemyCooldown > 0) enemyCooldown--;

    for (let i = magicList.length - 1; i >= 0; i--) {
      let m = magicList[i];
      m.move();
      m.draw();
      if (m.isDead() || m.x < 0 || m.x > canvas.width) magicList.splice(i, 1);
      else if (m.fromHero && checkCollision(m.getBounds(), enemy.getBounds())) {
        enemy.health -= 10;
        magicList.splice(i, 1);
      } else if (
        !m.fromHero &&
        checkCollision(m.getBounds(), hero.getBounds())
      ) {
        hero.health -= 10;
        magicList.splice(i, 1);
      }
    }

    hero.draw();
    enemy.draw();

    displayScore();

    if (hero.health <= 0) {
      gameOver = true;
      enemyWins++;
      restartBtn.style.display = "block";
      heroScore = 0;
      enemyScore = 0;
      checkMatchWinner();
    }
    if (enemy.health <= 0) {
      gameOver = true;
      heroWins++;
      restartBtn.style.display = "block";
      heroScore = 0;
      enemyScore = 0;
      checkMatchWinner();
    }
  } else {
    if (hero.health <= 0) displayWinner("Enemy Wins!");
    if (enemy.health <= 0) displayWinner("Hero Wins!");
    displayScore();
  }

  requestAnimationFrame(gameLoop);
}

initGame();
gameLoop();
