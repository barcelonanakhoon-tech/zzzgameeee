const mandooImg = new Image();
mandooImg.src = 'mandoo_sprite.png';

export class Player {
    constructor(charType, x, y) {
        this.type = charType; // 'mandu' or 'lucky'
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 40;
        this.speed = 6;
        this.color = charType === 'mandu' ? '#bd3144' : '#3164bd';
        
        this.hp = 3;
        this.cooldown = 0;
        this.ultCooldown = 0;
        this.ultMax = 600; // 10 seconds at 60fps
        
        this.tick = 0;
    }

    update(keys, canvasWidth, canvasHeight) {
        this.tick++;

        // 8-directional movement
        let dx = 0;
        let dy = 0;
        if (keys.ArrowUp || keys.KeyW) dy -= 1;
        if (keys.ArrowDown || keys.KeyS) dy += 1;
        if (keys.ArrowLeft || keys.KeyA) dx -= 1;
        if (keys.ArrowRight || keys.KeyD) dx += 1;

        if (dx !== 0 && dy !== 0) {
            dx *= 0.707; // Normalize diagonal speed
            dy *= 0.707;
        }

        this.x += dx * this.speed;
        this.y += dy * this.speed;

        // Clamp to screen
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > canvasWidth) this.x = canvasWidth - this.width;
        if (this.y < 0) this.y = 0;
        if (this.y + this.height > canvasHeight) this.y = canvasHeight - this.height;

        if (this.cooldown > 0) this.cooldown--;
        if (this.ultCooldown > 0) this.ultCooldown--;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);
        
        // Hover animation
        let hoverY = Math.sin(this.tick * 0.1) * 3;
        ctx.translate(0, hoverY);

        if (this.type === 'mandu' && mandooImg.complete && mandooImg.naturalWidth > 0) {
            // Sprite sheet cropping estimates (1024x1024 with headers)
            // Assuming cols are ~165px wide, rows are ~150px tall
            // Row 1 (Idle) is just below the 'MANDOO' header
            let frame = Math.floor((this.tick / 10) % 4);
            
            let sourceX = 30 + (frame * 165); // X offset + frame column
            let sourceY = 90; // Y offset for Row 1
            let sourceW = 130;
            let sourceH = 140;

            // Draw cropped ninja frame
            ctx.drawImage(
                mandooImg,
                sourceX, sourceY, sourceW, sourceH,
                -this.width - 10, -this.height - 10,
                this.width * 2.5, this.height * 2.5
            );
        } else {
            // Draw Fallback primitive Ninja shape
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(0, 0, 20, 0, Math.PI * 2);
            ctx.fill();
            
            // Headband
            ctx.fillStyle = this.type === 'mandu' ? '#333' : '#fff';
            ctx.fillRect(-20, -10, 40, 8);

            // Eyes
            ctx.fillStyle = this.type === 'mandu' ? '#fff' : '#000';
            ctx.fillRect(-2, -6, 4, 4);
            ctx.fillRect(8, -6, 4, 4);

            // Scarf tail
            ctx.fillStyle = '#cc0000';
            ctx.beginPath();
            let tailSwing = Math.sin(this.tick * 0.15) * 5;
            ctx.moveTo(-18, 5);
            ctx.lineTo(-30, 10 + tailSwing);
            ctx.lineTo(-15, 15);
            ctx.fill();
        }

        ctx.restore();
    }
}

export class Bullet {
    constructor(type, x, y) {
        this.type = type; // 'cat' or 'food'
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 16;
        this.speed = 12;
        this.markedForDeletion = false;
        this.tick = 0;
    }
    
    update() {
        this.tick++;
        this.x += this.speed;
        if (this.x > window.innerWidth) this.markedForDeletion = true;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        if (this.type === 'mandu') {
            if (mandooImg.complete && mandooImg.naturalWidth > 0) {
                 // Try to crop one of the cats from the "Attack" row (Row 3 assumed around Y=380)
                 ctx.drawImage(mandooImg, 550, 430, 130, 100, -10, -10, 50, 40);
            } else {
                 // Fallback Cat Rush
                 ctx.fillStyle = '#ffcc00';
                 ctx.beginPath();
                 ctx.arc(10, 8, 8, 0, Math.PI*2); // body
                 ctx.fill();
                 // Ears
                 ctx.moveTo(5, 2); ctx.lineTo(10, -5); ctx.lineTo(15, 2); ctx.fill();
                 ctx.fillStyle = 'black';
                 ctx.fillRect(12, 6, 2, 2); // eye
            }
        } else {
            // Draw Food (Burger)
            ctx.fillStyle = '#d2b48c'; // bun
            ctx.beginPath(); ctx.arc(10, 8, 8, 0, Math.PI, true); ctx.fill();
            ctx.fillStyle = '#654321'; // meat
            ctx.fillRect(2, 8, 16, 4);
            ctx.fillStyle = '#d2b48c'; // bottom bun
            ctx.beginPath(); ctx.arc(10, 12, 8, 0, Math.PI, false); ctx.fill();
        }
        ctx.restore();
    }
}

export class Enemy {
    constructor(type, x, y, hp) {
        this.type = type; // basic, wave, tank, fast
        this.x = x;
        this.y = y;
        this.width = type === 'tank' ? 50 : 30;
        this.height = type === 'tank' ? 50 : 30;
        this.hp = hp;
        
        this.speed = type === 'fast' ? 6 : (type === 'tank' ? 2 : 4);
        this.markedForDeletion = false;
        this.tick = 0;
        this.startY = y;
    }
    
    update() {
        this.tick++;
        this.x -= this.speed;
        
        if (this.type === 'wave') {
            this.y = this.startY + Math.sin(this.tick * 0.1) * 50;
        }

        if (this.x < -100) this.markedForDeletion = true;
    }

    draw(ctx) {
        ctx.fillStyle = this.type === 'tank' ? '#555' : (this.type === 'fast' ? '#ff4444' : '#9900ff');
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Single glowing eye (Nano Banana cute but creepy style)
        ctx.fillStyle = '#ffff00';
        ctx.fillRect(this.x + 5, this.y + 10, 10, 10);
        ctx.fillStyle = '#000';
        ctx.fillRect(this.x + 8, this.y + 13, 4, 4);
    }
}

export class Boss {
    constructor(type, x, y, hp) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.startY = y;
        this.width = 120;
        this.height = 120;
        this.hp = hp;
        this.maxHp = hp;
        this.tick = 0;
        this.phase = "enter";
        this.markedForDeletion = false;
    }

    update() {
        this.tick++;
        // Boss pattern
        if (this.phase === "enter") {
            if (this.x > window.innerWidth - 150) this.x -= 3;
            else this.phase = "attack";
        } else {
            // Hover up and down
            this.y = this.startY + Math.sin(this.tick * 0.05) * 100;
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#cc0000';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Giant Eye
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x + 40, this.y + 60, 30, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x + 30, this.y + 60, 10, 0, Math.PI*2);
        ctx.fill();

        // HP bar above boss
        ctx.fillStyle = 'red';
        ctx.fillRect(this.x, this.y - 15, this.width, 10);
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(this.x, this.y - 15, this.width * (this.hp / this.maxHp), 10);
    }
}

export class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 10;
        this.vy = (Math.random() - 0.5) * 10;
        this.life = 20;
        this.maxLife = 20;
        this.color = color;
        this.size = Math.random() * 6 + 2;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
    }
    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.life / this.maxLife;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.globalAlpha = 1;
    }
}
