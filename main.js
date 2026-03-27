const stages = [
    {
        id: 1, title: "시작의 안개", clueTitle: "기본 인적사항", clueText: "안녕하세요! 제 이름은 김낙훈(2001.07.19)입니다. 제 자기소개서 게임에 오신 것을 환영합니다! 저는 여수에서 태어났으며, 현재는 가족과 함께 안산에서 거주하고 있습니다.",
        bgColor: "#5cacee", bossType: "UFO",
        waves: [{ time: 25, type: 'basic', count: 3 }, { time: 200, type: 'basic', count: 4 }, { time: 400, type: 'wave', count: 5 }], bossTime: 600
    },
    {
        id: 2, title: "황혼의 무한성", clueTitle: "현재 상황", clueText: "제 포트폴리오를 구성하고 있는 현재, 저는 남은 학업을 성공적으로 마무리하기 위해 치열하게 졸업 준비에 박차를 가하고 있는 예비 졸업생입니다.",
        bgColor: "#d2691e", bossType: "Dragon",
        waves: [{ time: 50, type: 'wave', count: 4 }, { time: 200, type: 'tank', count: 2 }, { time: 350, type: 'basic', count: 6 }, { time: 550, type: 'wave', count: 5 }], bossTime: 800
    },
    {
        id: 3, title: "바르셀로나의 밤", clueTitle: "글로벌 역량 및 경험", clueText: "저는 스페인 바르셀로나에서 1년 동안 머물며 잊지 못할 훌륭한 교류 경험을 쌓았습니다. 뿐만 아니라, 학구열을 불태워 현지에서 스페인어 능력증명인 'DELE B2'를 당당히 취득했습니다!",
        bgColor: "#191970", bossType: "Eyes",
        waves: [{ time: 50, type: 'tank', count: 3 }, { time: 200, type: 'fast', count: 5 }, { time: 400, type: 'wave', count: 6 }, { time: 600, type: 'basic', count: 8 }], bossTime: 900
    },
    {
        id: 4, title: "라틴의 열정", clueTitle: "최종 꿈과 비전", clueText: "바르셀로나 거주 중 특유의 뜨거운 스페인 라틴 문화에 완전히 매료되었습니다. 저의 최종 꿈은 그곳 스페인으로 다시 건너가 현지에서 저만의 무기를 살린 멋진 '한식당'을 운영해보는 것입니다!",
        bgColor: "#4b0082", bossType: "Mech",
        waves: [{ time: 25, type: 'fast', count: 8 }, { time: 200, type: 'tank', count: 4 }, { time: 400, type: 'wave', count: 8 }, { time: 650, type: 'fast', count: 6 }], bossTime: 950
    },
    {
        id: 5, title: "새로운 챕터", clueTitle: "소통과 연락처", clueText: "지금까지 제 자기소개서 슈팅 게임을 플레이해 주셔서 대단히 감사합니다! 저에게 궁금한 점이 있으시다면 언제든지 [ fkrgns2361@naver.com ] 으로 연락해 주시길 바랍니다!",
        bgColor: "#8b0000", bossType: "FinalCore",
        waves: [{ time: 50, type: 'wave', count: 8 }, { time: 200, type: 'tank', count: 6 }, { time: 400, type: 'fast', count: 10 }, { time: 600, type: 'wave', count: 10 }, { time: 800, type: 'tank', count: 5 }], bossTime: 1100
    }
];

const finalSummary = `
- **이름/출생**: 김낙훈 (2001.07.19) / 여수 출생
- **주요 거주지**: 경기도 안산시
- **현재 진행사항**: 학사 졸업 준비 중
- **글로벌 역량**: 스페인 바르셀로나 1년 거주, 스페인어 자격증 DELE B2 취득
- **최종 목표**: 스페인 및 라틴 문화의 열정을 결합한 현지 스페인 한식당 운영
- **연락처**: fkrgns2361@naver.com (언제든 편하게 연락 부탁드립니다!)`;

// Image Assets (Pre-processed using Python for transparent background)
const assets = { mandooCanvas: null, luckyCanvas: null, enemyBasicCanvas: null, enemyTankCanvas: null, enemyFastCanvas: null, bossCanvas: null, petCatCanvas: null };

const srcs = { 
    'mandooCanvas': 'mandoo_sprite.png?v=13', 
    'luckyCanvas': 'lucky_sprite.png?v=13', 
    'enemyBasicCanvas': 'enemy_basic.png?v=13',
    'enemyTankCanvas': 'enemy_tank.png?v=13',
    'enemyFastCanvas': 'enemy_fast.png?v=13',
    'bossCanvas': 'enemy_boss.png?v=13',
    'petCatCanvas': 'pet_cat.png?v=1'
};
for (let key in srcs) {
    let img = new Image();
    img.onload = () => assets[key] = img; // We can assign img directly to the canvas variable name to avoid refactoring draw functions
    img.src = srcs[key];
}

const luckyUltImg = new Image(); luckyUltImg.src = 'lucky_ult.png?v=13';
const mandooUltImg = new Image(); mandooUltImg.src = 'mandoo_ult.png?v=13';

// Entities
class Player {
    constructor(charType, x, y) {
        this.type = charType;
        this.x = x; this.y = y;
        this.width = 40; this.height = 40;
        this.speed = 10; // Increased movement speed for more responsive arcade feel
        this.color = charType === 'mandu' ? '#bd3144' : '#3164bd';
        this.hp = 3; this.cooldown = 0; this.ultCount = 1; this.ultMax = 3; // Starts with 1 bomb, Max 3 bombs
        this.petLevel = 1; // Starts at Pet Level 1
        this.tick = 0;
    }
    update(keys, canvasWidth, canvasHeight) {
        this.tick++;
        let dx = 0, dy = 0;
        if (keys.ArrowUp || keys.KeyW) dy -= 1;
        if (keys.ArrowDown || keys.KeyS) dy += 1;
        if (keys.ArrowLeft || keys.KeyA) dx -= 1;
        if (keys.ArrowRight || keys.KeyD) dx += 1;
        if (dx !== 0 && dy !== 0) { dx *= 0.707; dy *= 0.707; }
        this.x += dx * this.speed;
        this.y += dy * this.speed;
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > canvasWidth) this.x = canvasWidth - this.width;
        if (this.y < 0) this.y = 0;
        if (this.y + this.height > canvasHeight) this.y = canvasHeight - this.height;
        if (this.cooldown > 0) this.cooldown--;
    }
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        let hoverY = Math.sin(this.tick * 0.1) * 3;
        ctx.translate(0, hoverY);

        if (this.type === 'mandu' && assets.mandooCanvas) {
            // Draw full single character image
            ctx.drawImage(assets.mandooCanvas, 0, 0, assets.mandooCanvas.width, assets.mandooCanvas.height, -this.width - 20, -this.height - 20, this.width * 3, this.height * 3);
        } else if (this.type === 'lucky' && assets.luckyCanvas) {
            // Draw full single character image
            ctx.drawImage(assets.luckyCanvas, 0, 0, assets.luckyCanvas.width, assets.luckyCanvas.height, -this.width - 25, -this.height - 25, this.width * 3.5, this.height * 3.5);
        } else {
            ctx.fillStyle = this.color; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = this.type === 'mandu' ? '#333' : '#fff'; ctx.fillRect(-20, -10, 40, 8);
            ctx.fillStyle = this.type === 'mandu' ? '#fff' : '#000'; ctx.fillRect(-2, -6, 4, 4); ctx.fillRect(8, -6, 4, 4);
            ctx.fillStyle = '#cc0000'; ctx.beginPath();
            let tailSwing = Math.sin(this.tick * 0.15) * 5;
            ctx.moveTo(-18, 5); ctx.lineTo(-30, 10 + tailSwing); ctx.lineTo(-15, 15); ctx.fill();
        }
        ctx.restore();
    }
}

class Bullet {
    constructor(type, x, y) {
        this.type = type; this.x = x; this.y = y;
        this.width = 20; this.height = 16;
        this.speed = 25; this.markedForDeletion = false; this.tick = 0;
    }
    update() { this.tick++; this.x += this.speed; if (this.x > window.innerWidth) this.markedForDeletion = true; }
    draw(ctx) {
        ctx.save(); ctx.translate(this.x, this.y);
        if (this.type === 'mandu') {
            // Mandoo fires super fast cyan energy blasts
            ctx.shadowBlur = 10; ctx.shadowColor = '#00ffff';
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(10, 8, 5, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(0, 255, 255, 0.5)'; ctx.fillRect(-15, 6, 20, 4);
        } else {
            // Lucky fires golden burgers
            ctx.shadowBlur = 10; ctx.shadowColor = '#ffcc00';
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(10, 8, 6, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255, 200, 0, 0.6)'; ctx.fillRect(-15, 5, 20, 6);
        }
        ctx.restore();
    }
}

class Pet {
    constructor(player) {
        this.player = player;
        this.x = player.x - 30; // Slightly behind and above
        this.y = player.y - 30;
        this.tick = 0;
        this.attackTimer = 0;
    }
    update(bullets) {
        this.tick++;
        // Follow player smoothly
        let targetX = this.player.x - 40;
        let targetY = this.player.y - 50;
        this.x += (targetX - this.x) * 0.1;
        this.y += (targetY - this.y) * 0.1;
        
        // Attack logic
        if (this.player.petLevel > 0) {
            this.attackTimer--;
            // High Speed Pet Attack! (Significantly reduced rates)
            let baseRate = 30; // 0.5 sec at default
            let rate = Math.max(4, baseRate - (this.player.petLevel - 1) * 6); // Up to 4 frames (INSANE SPEED)
            
            if (this.attackTimer <= 0) {
                this.attackTimer = rate;
                // Pet fires
                bullets.push(new PetBullet(this.player.type, this.x + 20, this.y + 20));
            }
        }
    }
    draw(ctx) {
        if (this.player.petLevel === 0) return;
        ctx.save();
        ctx.translate(this.x + 20, this.y + 20 + Math.sin(this.tick * 0.1) * 5); // Bobbing
        if (this.player.type === 'mandu') {
            if (assets.petCatCanvas) {
                ctx.drawImage(assets.petCatCanvas, 0, 0, assets.petCatCanvas.width, assets.petCatCanvas.height, -20, -20, 40, 40);
            }
        } else {
            // Lucky Sword
            ctx.rotate(Math.PI / 4); // Point slightly right-up
            ctx.shadowBlur = 10; ctx.shadowColor = '#00ffff';
            ctx.fillStyle = '#fff'; ctx.fillRect(-2, -15, 4, 30); // Blade
            ctx.fillStyle = '#ffcc00'; ctx.fillRect(-8, 10, 16, 4); // Crossguard
            ctx.fillStyle = '#444'; ctx.fillRect(-3, 14, 6, 12); // Handle
        }
        ctx.restore();
    }
}

class PetBullet {
    constructor(type, x, y) {
        this.type = type; this.x = x; this.y = y;
        this.width = 15; this.height = 10;
        this.speed = 18; this.markedForDeletion = false; this.tick = 0;
        this.piercing = false;
        
        if (this.type === 'mandu_stampede') {
            this.speed = 10;
            this.width = 40; this.height = 40;
            this.piercing = true; // Cats swipe across taking multiple hits
        }
    }
    update() { this.tick++; this.x += this.speed; if (this.x > window.innerWidth) this.markedForDeletion = true; }
    draw(ctx) {
        ctx.save(); ctx.translate(this.x, this.y);
        ctx.shadowBlur = 10;
        if (this.type === 'mandu') {
            // Fireball
            ctx.shadowColor = '#ff5500';
            ctx.fillStyle = '#ffaa00'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(255, 50, 0, 0.5)'; ctx.fillRect(-12, -4, 12, 8); // Tail
        } else if (this.type === 'mandu_stampede') {
            // Big cat rush!
            if (assets.petCatCanvas) {
                ctx.drawImage(assets.petCatCanvas, 0, 0, assets.petCatCanvas.width, assets.petCatCanvas.height, -20, -20, 40, 40);
            } else {
                ctx.fillStyle = 'orange'; ctx.fillRect(-20,-20,40,40);
            }
        } else {
            // Sword energy slash
            ctx.shadowColor = '#00ffff';
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(10, 0); ctx.lineTo(-10, 10); ctx.stroke();
        }
        ctx.restore();
    }
}

class PetUpgrade {
    constructor(x, y, vy = 0) {
        this.x = x; this.y = y; this.vy = vy;
        this.width = 20; this.height = 20;
        this.markedForDeletion = false;
        this.tick = 0;
    }
    update() {
        this.tick++; 
        if (this.vy > 0) {
            this.y += this.vy;
            this.x -= 0.5; // Slight drift
        } else {
            this.x -= 1.5; 
            this.y += Math.sin(this.tick * 0.1) * 2;
        }
        if (this.x < -50 || this.y > window.innerHeight + 50) this.markedForDeletion = true;
    }
    draw(ctx) {
        ctx.save(); ctx.translate(this.x + 10, this.y + 10);
        ctx.fillStyle = '#00ff00'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#005500'; ctx.font = '16px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('P', 0, 0); ctx.restore();
    }
}

class EnemyBullet {
    constructor(x, y, vx, vy, color = '#ff0044') {
        this.x = x; this.y = y;
        this.width = 10; this.height = 10;
        this.vx = vx; this.vy = vy;
        this.markedForDeletion = false;
        this.color = color;
    }
    update() {
        this.x += this.vx; this.y += this.vy;
        if (this.x < -50 || this.x > window.innerWidth + 50 || this.y < -50 || this.y > window.innerHeight + 50) {
            this.markedForDeletion = true;
        }
    }
    draw(ctx) {
        ctx.save();
        ctx.shadowBlur = 12; ctx.shadowColor = this.color;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(this.x, this.y, 6, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255, 0, 50, 0.4)'; ctx.beginPath(); ctx.arc(this.x, this.y, 4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }
}

class Enemy {
    constructor(type, x, y, hp, stageLevel = 1) {
        this.type = type; this.x = x; this.y = y;
        this.width = type === 'tank' ? 50 : 30; this.height = type === 'tank' ? 50 : 30;
        this.hp = hp; this.speed = type === 'fast' ? (5 + stageLevel) : (type === 'tank' ? 1.5 : (3 + stageLevel * 0.5));
        this.markedForDeletion = false; this.tick = 0; this.startY = y;
        this.shootTimer = Math.floor(Math.random() * 60) + 30; // Randomize initial shot
        this.stageLevel = stageLevel;
    }
    update(playerX, playerY, enemyBullets) {
        this.tick++; this.x -= this.speed;
        if (this.type === 'wave') this.y = this.startY + Math.sin(this.tick * 0.05) * 80;
        if (this.x < -100) this.markedForDeletion = true;

        // Bullet Hell: Enemies Shoot Projectiles!
        this.shootTimer--;
        if (this.shootTimer <= 0) {
            let baseRate = this.type === 'fast' ? 40 : 80;
            this.shootTimer = Math.max(10, baseRate - (this.stageLevel * 5)); // Faster fire rate with stageLevel
            // Aim at player
            let dx = (playerX + 20) - this.x;
            let dy = (playerY + 20) - this.y;
            let dist = Math.hypot(dx, dy);
            if (dist > 0) {
                // Shoot a faster fireball
                enemyBullets.push(new EnemyBullet(this.x, this.y + this.height / 2, (dx / dist) * 8, (dy / dist) * 8, '#ff0033'));
            }
        }
    }
    draw(ctx) {
        let asset = null;
        if (this.type === 'fast') asset = assets.enemyFastCanvas;
        else if (this.type === 'tank') asset = assets.enemyTankCanvas;
        else asset = assets.enemyBasicCanvas;
        
        if (asset) {
            ctx.drawImage(asset, 0, 0, asset.width, asset.height, this.x - 20, this.y - 20, this.width + 40, this.height + 40);
        } else {
            ctx.fillStyle = this.type === 'tank' ? '#555' : (this.type === 'fast' ? '#ff4444' : '#9900ff');
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.fillStyle = '#ffff00'; ctx.fillRect(this.x + 5, this.y + 10, 10, 10);
            ctx.fillStyle = '#000'; ctx.fillRect(this.x + 8, this.y + 13, 4, 4);
        }
    }
}

class Boss {
    constructor(type, x, y, hp, stageLevel = 1) {
        this.type = type; this.x = x; this.y = y; this.startY = y;
        this.width = 120; this.height = 120;
        this.hp = hp; this.maxHp = hp; this.tick = 0; this.phase = "enter"; this.markedForDeletion = false;
        this.patternTimer = 0;
        this.stageLevel = stageLevel;
    }
    update(playerX, playerY, enemyBullets) {
        this.tick++;
        if (this.phase === "enter") { if (this.x > window.innerWidth - 200) this.x -= 2; else this.phase = "attack"; }
        else { 
            let moveSpeed = 0.03 + (this.stageLevel * 0.01);
            this.y = this.startY + Math.sin(this.tick * moveSpeed) * 150; 
        }

        if (this.phase === "attack") {
            this.patternTimer++;
            let spiralSpeed = Math.max(15, 90 - this.stageLevel * 12);
            let bulletCount = 8 + this.stageLevel * 4;

            if (this.patternTimer % spiralSpeed === 0) {
                for (let i = 0; i < bulletCount; i++) {
                    let angle = (i / bulletCount) * Math.PI * 2 + (this.tick * 0.1);
                    let speed = 4 + this.stageLevel;
                    enemyBullets.push(new EnemyBullet(this.x + 60, this.y + 60, Math.cos(angle) * speed, Math.sin(angle) * speed, '#ff00ff'));
                }
            }

            let aimSpeed = Math.max(20, 70 - this.stageLevel * 10);
            if (this.patternTimer % aimSpeed === 0) {
                let dx = (playerX + 20) - (this.x + 60);
                let dy = (playerY + 20) - (this.y + 60);
                let angleToPlayer = Math.atan2(dy, dx);
                let spreadCount = Math.floor(1 + this.stageLevel / 2);
                for (let i = -spreadCount; i <= spreadCount; i++) {
                    let spread = angleToPlayer + (i * 0.15);
                    let speed = 5 + this.stageLevel;
                    enemyBullets.push(new EnemyBullet(this.x + 60, this.y + 60, Math.cos(spread) * speed, Math.sin(spread) * speed, '#ffff00'));
                }
            }
        }
    }
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        
        if (this.type === 'Dragon' && assets.bossCanvas) {
            ctx.drawImage(assets.bossCanvas, 0, 0, assets.bossCanvas.width, assets.bossCanvas.height, -this.width * 1.5, -this.height * 1.5, this.width * 3, this.height * 3);
        } else if (this.type === 'UFO') {
            ctx.shadowBlur = 20 + Math.sin(this.tick*0.1)*10; ctx.shadowColor = '#00ffff';
            ctx.fillStyle = '#114444'; ctx.beginPath(); ctx.ellipse(0, 0, 100, 40, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#00ffff'; ctx.beginPath(); ctx.ellipse(0, 0, 90, 30, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#222'; ctx.beginPath(); ctx.ellipse(0, -10, 50, 40, 0, Math.PI, 0); ctx.fill();
            ctx.fillStyle = '#fff';
            for(let i=0; i<6; i++) {
                let a = (i/6) * Math.PI*2 + this.tick*0.05;
                ctx.beginPath(); ctx.arc(Math.cos(a)*70, Math.sin(a)*15, 6, 0, Math.PI*2); ctx.fill();
            }
        } else if (this.type === 'Eyes') {
            ctx.shadowBlur = 30; ctx.shadowColor = '#ff00ff';
            ctx.fillStyle = '#220022'; ctx.beginPath(); ctx.arc(0, 0, 80, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ff00aa'; ctx.beginPath(); ctx.arc(0, 0, 40 + Math.sin(this.tick*0.1)*10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(10, -10, 15, 0, Math.PI * 2); ctx.fill(); 
            for(let i=0; i<4; i++) {
                let a = (i/4) * Math.PI*2 - this.tick*0.03;
                let ox = Math.cos(a) * 110; let oy = Math.sin(a) * 110;
                ctx.fillStyle = '#660066'; ctx.beginPath(); ctx.arc(ox, oy, 25, 0, Math.PI*2); ctx.fill();
                ctx.fillStyle = '#ff00ff'; ctx.beginPath(); ctx.arc(ox, oy, 12, 0, Math.PI*2); ctx.fill();
            }
        } else if (this.type === 'Mech') {
            ctx.fillStyle = '#333'; ctx.fillRect(-60, -80, 120, 160); 
            ctx.fillStyle = '#555'; ctx.fillRect(-80, -30, 160, 60); 
            ctx.fillStyle = '#ffcc00'; ctx.fillRect(-30, -50, 60, 30); 
            ctx.shadowBlur = 20; ctx.shadowColor = '#ff0000';
            ctx.fillStyle = '#ff0000'; 
            let glow = 20 + Math.sin(this.tick*0.2)*10;
            ctx.fillRect(-20, -45, 40, glow); 
        } else if (this.type === 'FinalCore') {
            ctx.rotate(this.tick * 0.02);
            for(let i=0; i<8; i++) {
                ctx.rotate(Math.PI / 4);
                ctx.fillStyle = '#330000'; ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(140, -30); ctx.lineTo(140, 30); ctx.fill();
                ctx.fillStyle = '#ff0000'; ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(120, -15); ctx.lineTo(120, 15); ctx.fill();
            }
            ctx.rotate(-this.tick * 0.04);
            ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 50; ctx.shadowColor = '#ff5500';
            ctx.fillStyle = '#ff3300'; ctx.beginPath(); ctx.arc(0, 0, 50 + Math.sin(this.tick*0.3)*15, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        
        ctx.fillStyle = 'red'; ctx.fillRect(this.x, this.y - 15, this.width, 10);
        ctx.fillStyle = '#00ff00'; ctx.fillRect(this.x, this.y - 15, this.width * (this.hp / this.maxHp), 10);
    }
}

class Particle {
    constructor(x, y, color) {
        this.x = x; this.y = y; this.vx = (Math.random() - 0.5) * 10; this.vy = (Math.random() - 0.5) * 10;
        this.life = 20; this.maxLife = 20; this.color = color; this.size = Math.random() * 6 + 2;
    }
    update() { this.x += this.vx; this.y += this.vy; this.life--; }
    draw(ctx) {
        ctx.fillStyle = this.color; ctx.globalAlpha = this.life / this.maxLife; ctx.fillRect(this.x, this.y, this.size, this.size); ctx.globalAlpha = 1;
    }
}

class Item {
    constructor(x, y, vy = 0) {
        this.x = x; this.y = y; this.vy = vy;
        this.width = 30; this.height = 30;
        this.markedForDeletion = false;
        this.tick = 0;
    }
    update() {
        this.tick++;
        if (this.vy > 0) {
            this.y += this.vy;
            this.x -= 0.5; 
        } else {
            this.x -= 2; // Drift left slowly
            this.y += Math.sin(this.tick * 0.1) * 3; // Bob up and down
        }
        if (this.x < -50 || this.y > window.innerHeight + 50) this.markedForDeletion = true;
    }
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + 15, this.y + 15);
        ctx.rotate(this.tick * 0.05);
        ctx.fillStyle = '#ff00ff'; // Bright purple bomb item
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = '18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.rotate(-this.tick * 0.05); // counter rotate text
        ctx.fillText('B', 0, 0); // Bomb indicator
        ctx.restore();
    }
}

// Game Logic
class Game {
    constructor(canvas, charType) {
        this.isAutoStage = (charType === 'professor');
        let visualType = charType === 'professor' ? 'lucky' : charType;

        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = window.innerWidth; this.height = window.innerHeight;
        this.canvas.width = this.width; this.canvas.height = this.height;
        this.player = new Player(visualType, 100, this.height / 2);
        this.pet = new Pet(this.player);
        this.bullets = []; this.enemies = []; this.boss = null; this.particles = []; this.items = []; this.petUpgrades = [];
        this.enemyBullets = []; // BULLET HELL ARRAY
        this.currentStageIndex = 0; this.tick = 0; this.bgScroll = 0;
        this.state = 'PLAYING'; this.score = 0; this.waveIndex = 0; this.bossSpawned = false;
        this.shakeTimer = 0; this.ultActiveTimer = 0; this.ultType = visualType;
        this.petUltTimer = 0; this.swordShieldTimer = 0;
        this.bossItemTimer = 0;
        this.loadStage(0);
    }
    loadStage(index) {
        this.currentStageIndex = index;
        if (index >= stages.length) return;
        this.stageConfig = stages[index];
        this.tick = 0; this.waveIndex = 0; this.bossSpawned = false;
        this.enemies = []; this.bullets = []; this.particles = []; this.boss = null; this.enemyBullets = []; this.items = []; this.petUpgrades = [];
        this.player.y = this.height / 2; this.state = 'PLAYING';
        this.petUltTimer = 0; this.swordShieldTimer = 0;
    }
    update(keys) {
        if (this.state !== 'PLAYING') return;
        this.tick++; this.bgScroll -= 5; // Faster scrolling for Tengai feel
        
        if (this.isAutoStage) {
            if (this.tick === 5) this.activateUltimate(); // Flashy auto intro
            if (this.player.x < this.width / 3) this.player.x += 10; // Zoom forward to 1/3 of screen
            
            // Instantly summon Boss!
            if (!this.bossSpawned && this.tick > 20) {
                this.bossSpawned = true;
                this.boss = new Boss(this.stageConfig.bossType, this.width + 100, this.height / 2 - 60, 100, this.currentStageIndex + 1);
            }
            
            // Update Boss animation naturally to drag it from right-to-left
            if (this.boss) this.boss.update(this.player.x, this.player.y, this.enemyBullets);
            
            // Explode the boss
            if (this.boss && this.tick === 80) {
                this.boss.hp = 0; // Assassinate
                this.activateUltimate(); // Screen flash again!
                this.score += 99999;
            }
            
            // Finish stage cleanly!
            if (this.boss && this.boss.hp <= 0 && this.state !== 'CLEARED') {
                this.spawnParticles(this.boss.x + this.boss.width / 2, this.boss.y + this.boss.height / 2, 50, '#ffaa00');
                if (window.onBossDefeat) window.onBossDefeat();
                this.state = 'CLEARED';
                setTimeout(() => { if (window.onStageCleared) window.onStageCleared(stages[this.currentStageIndex]); }, 1000);
            }
            
            // Required processing to allow drawing
            if (this.shakeTimer > 0) this.shakeTimer--;
            if (this.ultActiveTimer > 0) this.ultActiveTimer--;
            this.particles.forEach(p => p.update()); this.particles = this.particles.filter(p => p.life > 0);
            
            return; // Skip drawing endless swarms of enemies, just show the boss death cleanly!
        }

        if (this.shakeTimer > 0) this.shakeTimer--;
        if (this.swordShieldTimer > 0) this.swordShieldTimer--; // Lucky's shield
        if (this.ultActiveTimer > 0) this.ultActiveTimer--;
        this.player.update(keys, this.width, this.height);
        this.pet.update(this.bullets); // Fire pet bullets!
        
        // Pet Max-Level Ultimate Auto Logic
        if (this.player.petLevel >= 5) {
            this.petUltTimer++;
            if (this.petUltTimer >= 300) { // Every 5 seconds
                this.petUltTimer = 0;
                if (this.player.type === 'mandu') {
                    // Cat Stampede!
                    for(let i=0; i<30; i++) {
                        setTimeout(() => {
                            this.bullets.push(new PetBullet('mandu_stampede', -50 - Math.random()*100, Math.random()*this.height));
                        }, i * 30);
                    }
                } else {
                    // Sword Shield! 4 seconds of invincibility
                    this.swordShieldTimer = 240; 
                }
            }
        } else {
            this.petUltTimer = 0;
        }

        // Continuous shooting (Power-up System: Lines = petLevel)
        if (keys.KeyZ && this.player.cooldown <= 0) {
            let rowCount = this.player.petLevel; 
            for(let i=0; i<rowCount; i++) {
                let offset = (i - (rowCount-1)/2) * 20; // Spread bullets vertically
                this.bullets.push(new Bullet(this.player.type, this.player.x + this.player.width, this.player.y + this.player.height / 2 - 8 + offset));
            }
            this.player.cooldown = 5; // Fast fire rate
            if (window.onShoot) window.onShoot();
        }

        if (keys.KeyX && this.player.ultCount > 0 && this.ultActiveTimer <= 0) {
            this.player.ultCount--; 
            this.activateUltimate();
        }

        this.bullets.forEach((b) => b.update());
        this.bullets = this.bullets.filter(b => !b.markedForDeletion);

        this.enemyBullets.forEach((eb) => eb.update());
        this.enemyBullets = this.enemyBullets.filter(eb => !eb.markedForDeletion);

        this.spawnEnemies();

        // Enemy update & Player Bullet Collision
        this.enemies.forEach(e => {
            e.update(this.player.x, this.player.y, this.enemyBullets); // Enemies aim at player
            this.bullets.forEach(b => {
                if (!b.markedForDeletion && this.checkCollision(b, e)) {
                    b.markedForDeletion = true; e.hp -= 1;
                    this.spawnParticles(b.x + b.width, b.y, 5, '#ffee00');
                    if (e.hp <= 0) { 
                        e.markedForDeletion = true; 
                        this.score += 100; 
                        // Drop rates set to 70% each as requested
                        if (Math.random() < 0.70) this.petUpgrades.push(new PetUpgrade(e.x, e.y));
                        if (Math.random() < 0.70) this.items.push(new Item(e.x, e.y));
                        
                        if (window.onEnemyKill) window.onEnemyKill(); 
                    }
                }
            });
            // Restored enemy body collision damage based on user feedback!
            if (this.checkCollision(e, this.player) && this.ultActiveTimer <= 0 && this.shakeTimer <= 0 && this.swordShieldTimer <= 0) {
                this.shakeTimer = 30; // Brief invincibility frames via screen shake timer
                e.hp -= 3;
                this.player.hp -= 1;
                this.player.petLevel = 1; // Pet resets!
                this.spawnParticles(this.player.x, this.player.y, 25, '#ff0000');
                if (window.onDamage) window.onDamage();
                if (this.player.hp <= 0) this.triggerGameOver();
            }
        });
        this.enemies = this.enemies.filter(e => !e.markedForDeletion);

        // Boss Item Drop (Every 10 seconds during Boss fight)
        if (this.boss && this.boss.hp > 0 && this.state === 'PLAYING') {
            this.bossItemTimer++;
            if (this.bossItemTimer >= 600) { // 600 ticks = 10 sec
                this.bossItemTimer = 0;
                let rx = Math.random() * (this.width - 200) + 100;
                if (Math.random() > 0.5) this.items.push(new Item(rx, -50, 2.5)); // Drop Bomb from sky
                else this.petUpgrades.push(new PetUpgrade(rx, -50, 2.5)); // Drop Pet P from sky
            }
        } else {
            this.bossItemTimer = 0;
        }

        // Player vs Enemy Bullets (Bullet Hell Dodge Mechanics)
        // DRAMATICALLY widened hitbox to visually match the player character sprite
        let playerHitbox = { x: this.player.x, y: this.player.y, width: 40, height: 40 };
        this.enemyBullets.forEach(eb => {
            if (!eb.markedForDeletion && this.checkHitbox(eb, playerHitbox)) {
                eb.markedForDeletion = true;
                if (this.ultActiveTimer <= 0 && this.shakeTimer <= 0 && this.swordShieldTimer <= 0) { // Invincible during Ult, I-frames, or Shield
                    this.player.hp -= 1;
                    this.player.petLevel = 1; // Pet resets!
                    this.shakeTimer = 30; // 0.5 sec I-frame!
                    this.spawnParticles(this.player.x, this.player.y, 15, '#ff0000');
                    if (window.onDamage) window.onDamage();
                    if (this.player.hp <= 0) this.triggerGameOver();
                }
            }
        });

        if (this.boss) {
            this.boss.update(this.player.x, this.player.y, this.enemyBullets);
            this.bullets.forEach(b => {
                if (!b.markedForDeletion && this.checkCollision(b, this.boss)) {
                    b.markedForDeletion = true; this.boss.hp -= 1;
                    this.spawnParticles(b.x + b.width, b.y, 5, '#ff5500'); if (window.onBossHit) window.onBossHit();
                }
            });
            // Restored Boss body damage & I-Frames
            if (this.checkCollision(this.boss, this.player) && this.ultActiveTimer <= 0 && this.shakeTimer <= 0 && this.swordShieldTimer <= 0) {
                this.shakeTimer = 30;
                this.player.hp -= 1;
                this.player.petLevel = 1; // Pet resets!
                this.spawnParticles(this.player.x, this.player.y, 25, '#ff0000');
                if (window.onDamage) window.onDamage();
                if (this.player.hp <= 0) this.triggerGameOver();
            }

            if (this.boss.hp <= 0 && this.state !== 'CLEARED') {
                this.spawnParticles(this.boss.x + this.boss.width / 2, this.boss.y + this.boss.height / 2, 50, '#ffaa00');
                if (window.onBossDefeat) window.onBossDefeat();
                this.state = 'CLEARED';
                this.enemyBullets = []; // Clear bullets on kill
                setTimeout(() => { if (window.onStageCleared) window.onStageCleared(stages[this.currentStageIndex]); }, 1000);
            }
        }
        // Item Collection
        this.items.forEach(item => {
            item.update();
            if (!item.markedForDeletion && this.checkHitbox(item, playerHitbox)) {
                item.markedForDeletion = true;
                if (this.player.ultCount < 3) this.player.ultCount++;
                this.score += 500;
                playSound('clear'); // Item collect sound
                this.spawnParticles(item.x, item.y, 25, '#ff00ff');
            }
        });
        this.items = this.items.filter(i => !i.markedForDeletion);
        
        // Pet Upgrade Collection
        this.petUpgrades.forEach(pu => {
            pu.update();
            if (!pu.markedForDeletion && this.checkHitbox(pu, playerHitbox)) {
                pu.markedForDeletion = true;
                if (this.player.petLevel < 5) this.player.petLevel++;
                this.score += 300;
                this.spawnParticles(pu.x, pu.y, 20, '#00ff00');
            }
        });
        this.petUpgrades = this.petUpgrades.filter(p => !p.markedForDeletion);

        this.particles.forEach(p => p.update()); this.particles = this.particles.filter(p => p.life > 0);
    }
    spawnEnemies() {
        if (this.bossSpawned) return;
        let stageLevel = this.currentStageIndex + 1;
        if (this.waveIndex < this.stageConfig.waves.length) {
            let nextWave = this.stageConfig.waves[this.waveIndex];
            if (this.tick >= nextWave.time) {
                for (let i = 0; i < nextWave.count; i++) {
                    let y = Math.random() * (this.height - 100) + 50;
                    let x = this.width + Math.random() * 200 + (i * 50);
                    let hp = 3 * (1 + (stageLevel * 0.5));
                    this.enemies.push(new Enemy(nextWave.type, x, y, hp, stageLevel));
                }
                this.waveIndex++;
            }
        }
        if (this.tick >= this.stageConfig.bossTime && !this.bossSpawned) {
            this.bossSpawned = true;
            let bossHPMultiplier = 1 + this.currentStageIndex * 1.5;
            this.boss = new Boss(this.stageConfig.bossType, this.width + 100, this.height / 2 - 60, 100 * bossHPMultiplier, stageLevel);
        }
    }
    activateUltimate() {
        this.shakeTimer = 30; this.ultActiveTimer = 60; if (window.onUlt) window.onUlt();
        let damage = 50;
        this.enemyBullets = []; // Board clear!
        this.enemies.forEach(e => { e.hp -= damage; if (e.hp <= 0) { e.markedForDeletion = true; this.score += 100; this.spawnParticles(e.x, e.y, 10, '#00ffff'); } });
        if (this.boss) { this.boss.hp -= damage; this.spawnParticles(this.boss.x, this.boss.y, 30, '#00ffff'); }
    }
    spawnParticles(x, y, count, color) { for (let i = 0; i < count; i++) this.particles.push(new Particle(x, y, color)); }
    checkCollision(r1, r2) { return (r1.x < r2.x + r2.width && r1.x + r1.width > r2.x && r1.y < r2.y + r2.height && r1.y + r1.height > r2.y); }
    checkHitbox(dot, core) { return (dot.x < core.x + core.width && dot.x + dot.width > core.x && dot.y < core.y + core.height && dot.y + dot.height > core.y); }
    triggerGameOver() { this.state = 'GAMEOVER'; if (window.onGameOver) window.onGameOver(); }

    draw() {
        this.ctx.save();
        if (this.shakeTimer > 0) { this.ctx.translate((Math.random() - 0.5) * 15, (Math.random() - 0.5) * 15); }
        this.ctx.fillStyle = this.stageConfig ? this.stageConfig.bgColor : '#000'; 
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Infinity Castle (귀멸의 칼날 무한성) Procedural Rendering
        let M = Math.max(this.width * 2, 3000); // Large wrap-around modulus
        for(let layer = 1; layer <= 3; layer++) {
            let speed = layer * 0.3;
            // Theme: Deep reds, blacks, and glowing warm shoji light
            let shade = layer === 1 ? '#1a0505' : (layer === 2 ? '#3a1111' : '#5c1f1f');
            let woodColor = layer === 1 ? '#221111' : (layer === 2 ? '#3a1a1a' : '#4f2424');
            let paperColor = layer === 1 ? 'rgba(255, 200, 150, 0.1)' : (layer === 2 ? 'rgba(255, 220, 180, 0.3)' : 'rgba(255, 240, 200, 0.6)');

            for(let i=0; i<30; i++) {
                // Deterministic pseudo-random generation based on index
                let rndX = (i * 383) % Math.max(M, 4000); 
                let rndY = (i * 251) % (this.height * 2) - this.height * 0.5; 
                let rawX = rndX + this.bgScroll * speed;
                let cx = ((rawX % M) + M) % M;
                cx -= 400; // Edge buffer
                
                let w = 150 + (i % 5) * 60;
                let h = 120 + (i % 4) * 80;
                
                this.ctx.save();
                this.ctx.translate(cx, rndY);
                
                // Surreal impossible gravity orientations
                let rotType = i % 5;
                if (rotType === 1) this.ctx.rotate(Math.PI / 2);
                else if (rotType === 2) this.ctx.rotate(-Math.PI / 2);
                else if (rotType === 3) this.ctx.rotate(Math.PI);
                
                // Platform base
                this.ctx.fillStyle = shade;
                this.ctx.fillRect(-w/2, -h/2, w, h);
                
                // Shoji screen (Traditional Japanese paper doors)
                if (i % 2 === 0) {
                    this.ctx.fillStyle = paperColor;
                    this.ctx.shadowBlur = layer * 8;
                    this.ctx.shadowColor = '#ffaa00';
                    this.ctx.fillRect(-w/2 + 10, -h/2 + 10, w - 20, h - 20);
                    this.ctx.shadowBlur = 0;
                    
                    this.ctx.fillStyle = woodColor;
                    // Shoji Grid lines
                    for(let gx = 0; gx < w-20; gx += 30) this.ctx.fillRect(-w/2 + 10 + gx, -h/2 + 10, 4, h - 20);
                    for(let gy = 0; gy < h-20; gy += 30) this.ctx.fillRect(-w/2 + 10, -h/2 + 10 + gy, w - 20, 4);
                }
                
                // Giant intersecting wooden pillars stretching to infinity
                if (i % 3 !== 0) {
                    this.ctx.fillStyle = woodColor;
                    this.ctx.shadowBlur = layer * 5;
                    this.ctx.shadowColor = '#000';
                    // Draw a long pillar slicing vertically through the space
                    this.ctx.fillRect(-w/2 - 40 + (i%5)*10, -1500, 30, 3000); 
                }

                this.ctx.restore();
            }
        }
        if (this.ultActiveTimer > 0) {
            let progress = 1 - (this.ultActiveTimer / 60);

            if (this.ultType === 'mandu') {
                if (mandooUltImg.complete && mandooUltImg.naturalWidth > 0) {
                    this.ctx.globalCompositeOperation = 'multiply';
                    this.ctx.globalAlpha = this.ultActiveTimer / 60;
                    this.ctx.drawImage(mandooUltImg, 0, 0, this.width, this.height);
                    this.ctx.globalCompositeOperation = 'source-over';
                    this.ctx.globalAlpha = 1;
                } else {
                    this.ctx.strokeStyle = `rgba(255, 0, 0, ${this.ultActiveTimer / 60})`; this.ctx.lineWidth = 15;
                    for (let i = 0; i < 3; i++) { this.ctx.beginPath(); this.ctx.moveTo(this.width, this.height * 0.2 + i * 150); this.ctx.lineTo(0, this.height * 0.8 - i * 50); this.ctx.stroke(); }
                }
            } else {
                if (luckyUltImg.complete && luckyUltImg.naturalWidth > 0) {
                    let sharkW = luckyUltImg.naturalWidth; let sharkH = luckyUltImg.naturalHeight; let scale = (this.height * 1.2) / sharkH;
                    // Moves from left edge to right edge
                    let sharkX = -this.width / 2 + (progress * this.width * 1.5); 
                    let sharkY = this.height / 2 - (sharkH * scale) / 2 + (1 - progress) * 100;
                    this.ctx.globalCompositeOperation = 'multiply'; this.ctx.globalAlpha = this.ultActiveTimer / 60;
                    
                    this.ctx.save();
                    // Assuming the original shark image faces left, we flip it horizontally
                    this.ctx.translate(sharkX + (sharkW * scale) / 2, sharkY);
                    this.ctx.scale(-1, 1);
                    this.ctx.drawImage(luckyUltImg, -(sharkW * scale) / 2, 0, sharkW * scale, sharkH * scale);
                    this.ctx.restore();
                    
                    this.ctx.globalCompositeOperation = 'source-over'; this.ctx.globalAlpha = 1;
                } else {
                    this.ctx.fillStyle = `rgba(0, 100, 255, ${this.ultActiveTimer / 60})`; this.ctx.beginPath(); this.ctx.moveTo(0, this.height); this.ctx.lineTo(this.width, this.height / 2); this.ctx.lineTo(0, 0); this.ctx.fill();
                    this.ctx.fillStyle = 'white'; for (let i = 0; i < 10; i++) { this.ctx.beginPath(); this.ctx.moveTo(0, i * (this.height / 10)); this.ctx.lineTo((this.ultActiveTimer / 60) * 100, i * (this.height / 10) + 20); this.ctx.lineTo(0, i * (this.height / 10) + 40); this.ctx.fill(); }
                }
            }
        }

        // Draw Enemy Bullets
        this.enemyBullets.forEach(eb => eb.draw(this.ctx));

        // Draw Hitbox Core (For Bullet Hell clarity)
        if (this.state === 'PLAYING') {
            this.ctx.fillStyle = 'white';
            this.ctx.beginPath();
            this.ctx.arc(this.player.x + 20, this.player.y + 20, 3, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.strokeStyle = 'red';
            this.ctx.stroke();
        }


        // Draw target assets
        this.items.forEach(i => i.draw(this.ctx));
        this.petUpgrades.forEach(i => i.draw(this.ctx));
        this.particles.forEach(p => p.draw(this.ctx)); this.bullets.forEach(b => b.draw(this.ctx)); this.enemies.forEach(e => e.draw(this.ctx));
        if (this.boss) this.boss.draw(this.ctx); 
        if (this.state === 'PLAYING') {
            this.pet.draw(this.ctx);
            // Draw Lucky's Shield if active!
            if (this.swordShieldTimer > 0) {
                this.ctx.save();
                this.ctx.translate(this.player.x + 20, this.player.y + 20);
                this.ctx.rotate(this.tick * 0.4); // Fast spin
                this.ctx.shadowBlur = 15; this.ctx.shadowColor = '#00ffff';
                for(let i=0; i<4; i++) {
                    this.ctx.fillStyle = '#fff'; this.ctx.fillRect(-2, -60, 4, 40); // 4 Blades spinning!
                    this.ctx.rotate(Math.PI / 2);
                }
                this.ctx.restore();
            }
            this.player.draw(this.ctx);
        }
        this.ctx.restore();
    }
}

// MAIN RUNTIME LOGIC
let game;
let gameLoopId;
const canvas = document.getElementById('gameCanvas');
const hud = document.getElementById('hud');
const charSelectScreen = document.getElementById('char-select-screen');
const clearModal = document.getElementById('clear-modal');
const gameOverModal = document.getElementById('game-over-modal');
const finalModal = document.getElementById('final-modal');

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let bgmInterval = null;
let isPlayingBgm = false;
let bgmGainNode = null;

function playSound(type) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.connect(gainNode); gainNode.connect(audioCtx.destination);
    
    if (type === 'shoot') { 
        osc.type = 'square'; 
        osc.frequency.setValueAtTime(800, audioCtx.currentTime); 
        osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.05); 
        gainNode.gain.setValueAtTime(0.03, audioCtx.currentTime); 
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.05); 
        osc.start(); osc.stop(audioCtx.currentTime + 0.05); 
    }
    else if (type === 'hit') { 
        osc.type = 'sawtooth'; 
        osc.frequency.setValueAtTime(150, audioCtx.currentTime); 
        osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.1); 
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime); 
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.1); 
        
        let osc2 = audioCtx.createOscillator();
        osc2.type = 'square';
        osc2.frequency.setValueAtTime(120, audioCtx.currentTime); 
        osc2.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.1); 
        osc2.connect(gainNode);
        osc2.start(); osc2.stop(audioCtx.currentTime + 0.1);
        
        osc.start(); osc.stop(audioCtx.currentTime + 0.1); 
    }
    else if (type === 'ult') { 
        osc.type = 'sine'; 
        osc.frequency.setValueAtTime(800, audioCtx.currentTime); 
        osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.5); 
        gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime); 
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5); 
        osc.start(); osc.stop(audioCtx.currentTime + 0.5); 
    }
    else if (type === 'clear') { 
        osc.type = 'square'; 
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); 
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1); 
        osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.2); 
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime); 
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.6); 
        osc.start(); osc.stop(audioCtx.currentTime + 0.6); 
    }
}

function startBGM() {
    if (isPlayingBgm) return;
    isPlayingBgm = true;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    if (!bgmGainNode) {
        bgmGainNode = audioCtx.createGain();
        bgmGainNode.gain.value = 0.06; // Retro BGM volume
        bgmGainNode.connect(audioCtx.destination);
    }
    // 8-bit retro action melody
    const melody = [
        392, 0, 392, 440, 493, 0, 493, 523, 587, 0, 587, 523, 493, 0, 440, 392,
        329, 0, 329, 392, 440, 0, 440, 493, 523, 0, 523, 493, 440, 0, 392, 349
    ]; 
    const tempo = 0.12; 
    let noteIndex = 0;
    bgmInterval = setInterval(() => {
        let t = audioCtx.currentTime + 0.05;
        let freq = melody[noteIndex % melody.length];
        if (freq > 0) {
            let noteOsc = audioCtx.createOscillator();
            let noteGain = audioCtx.createGain();
            noteOsc.type = 'triangle'; // Retro bass style
            noteOsc.frequency.value = freq;
            noteOsc.connect(noteGain);
            noteGain.connect(bgmGainNode);
            noteGain.gain.setValueAtTime(0.8, t);
            noteGain.gain.setTargetAtTime(0, t + 0.02, 0.05); 
            noteOsc.start(t);
            noteOsc.stop(t + tempo);
        }
        noteIndex++;
    }, tempo * 1000);
}

function stopBGM() {
    isPlayingBgm = false;
    clearInterval(bgmInterval);
}

window.onShoot = () => playSound('shoot'); window.onBossHit = () => playSound('hit'); window.onEnemyKill = () => playSound('hit'); window.onDamage = () => playSound('hit'); window.onUlt = () => playSound('ult');
window.onStageCleared = (stageData) => { stopBGM(); playSound('clear'); document.getElementById('clear-title').innerText = `${stageData.title} CLEARED!`; document.getElementById('unlocked-clue').innerHTML = `<h3>${stageData.clueTitle}</h3><p>${stageData.clueText}</p>`; toggleUI('CLEAR'); updateHUD(); };
window.onBossDefeat = () => playSound('hit');
window.onGameOver = () => { stopBGM(); playSound('hit'); toggleUI('GAMEOVER'); };

const keys = {};
function toggleUI(showType) {
    charSelectScreen.classList.add('hidden'); clearModal.classList.add('hidden'); gameOverModal.classList.add('hidden'); finalModal.classList.add('hidden'); hud.classList.remove('hidden');
    if (showType === 'START') { charSelectScreen.classList.remove('hidden'); hud.classList.add('hidden'); }
    else if (showType === 'CLEAR') clearModal.classList.remove('hidden');
    else if (showType === 'GAMEOVER') gameOverModal.classList.remove('hidden');
    else if (showType === 'FINAL') finalModal.classList.remove('hidden');
}

function updateHUD() {
    if (!game) return;
    document.getElementById('hp-bar').innerText = '♥'.repeat(Math.max(0, game.player.hp));
    document.getElementById('score').innerText = game.score;
    document.getElementById('pet-level').innerText = game.player.petLevel;
    document.getElementById('pet-level').style.color = game.player.petLevel === 5 ? '#00ffff' : '#fff';
    document.getElementById('collected-info').innerText = game.currentStageIndex;
    
    // Bombs HUD
    let ultText = "💣".repeat(game.player.ultCount) + (game.player.ultCount === 0 ? "NO BOMBS [X]" : " [X]");
    document.getElementById('ult-status').innerText = ultText;
    document.getElementById('ult-status').style.color = game.player.ultCount > 0 ? "#ffcc00" : "#888";
    
    if (game.stageConfig) document.getElementById('stage-info').innerText = `Stage ${game.currentStageIndex + 1}: ${game.stageConfig.title}`;
}

function startGameLoop() {
    if (gameLoopId) cancelAnimationFrame(gameLoopId);
    function loop() { if (game.state === 'PLAYING') { game.update(keys); game.draw(); updateHUD(); } gameLoopId = requestAnimationFrame(loop); }
    loop();
}

function initGame(charType) {
    game = new Game(canvas, charType);
    window.addEventListener('keydown', (e) => keys[e.code] = true);
    window.addEventListener('keyup', (e) => keys[e.code] = false);
    startGameLoop(); toggleUI('PLAYING');
    startBGM();
}

document.getElementById('btn-mandu').addEventListener('click', () => { if (audioCtx.state === 'suspended') audioCtx.resume(); initGame('mandu'); playSound('shoot'); });
document.getElementById('btn-lucky').addEventListener('click', () => { if (audioCtx.state === 'suspended') audioCtx.resume(); initGame('lucky'); playSound('shoot'); });
document.getElementById('btn-professor').addEventListener('click', () => { if (audioCtx.state === 'suspended') audioCtx.resume(); initGame('professor'); playSound('shoot'); });

document.getElementById('next-stage-btn').addEventListener('click', () => {
    if (game.currentStageIndex + 1 >= stages.length) { document.getElementById('final-summary').innerHTML = finalSummary.replace(/\n/g, '<br>'); toggleUI('FINAL'); }
    else { game.loadStage(game.currentStageIndex + 1); toggleUI('PLAYING'); startBGM(); }
});
document.getElementById('retry-btn').addEventListener('click', () => { game.player.hp = 3; game.loadStage(game.currentStageIndex); toggleUI('PLAYING'); startBGM(); });
document.getElementById('restart-btn').addEventListener('click', () => { location.reload(); });

toggleUI('START');
console.log("Game Loaded successfully. Click a character card.");
