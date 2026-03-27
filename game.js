import { Player, Bullet, Enemy, Boss, Particle } from './entities.js?v=3';
import { stages } from './stages.js?v=3';

const luckyUltImg = new Image();
luckyUltImg.src = 'lucky_ult.png';

export class Game {
    constructor(canvas, charType) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;

        this.player = new Player(charType, 100, this.height / 2);
        this.bullets = [];
        this.enemies = [];
        this.boss = null;
        this.particles = [];
        
        this.currentStageIndex = 0;
        this.tick = 0;
        this.bgScroll = 0;
        
        this.state = 'PLAYING'; // PLAYING, CLEARED, GAMEOVER
        this.unlockedInfo = [];
        this.score = 0;
        
        this.waveIndex = 0;
        this.bossSpawned = false;
        
        // Ultimate State Effects
        this.shakeTimer = 0;
        this.ultActiveTimer = 0;
        this.ultType = charType;
        
        this.loadStage(0);
    }

    loadStage(index) {
        this.currentStageIndex = index;
        if (index >= stages.length) return; // End of game

        this.stageConfig = stages[index];
        this.tick = 0;
        this.waveIndex = 0;
        this.bossSpawned = false;
        
        this.enemies = [];
        this.bullets = [];
        this.particles = [];
        this.boss = null;
        this.player.y = this.height / 2;
        this.state = 'PLAYING';
    }

    update(keys) {
        if (this.state !== 'PLAYING') return;
        this.tick++;
        this.bgScroll -= 2; // Scrolling background

        // Shake logic
        if (this.shakeTimer > 0) this.shakeTimer--;
        if (this.ultActiveTimer > 0) this.ultActiveTimer--;

        // Player update
        this.player.update(keys, this.width, this.height);

        // Shooting
        if (keys.KeyZ && this.player.cooldown <= 0) {
            this.bullets.push(new Bullet(this.player.type, this.player.x + this.player.width, this.player.y + this.player.height/2 - 8));
            this.player.cooldown = 15; // Attack speed
            if (window.onShoot) window.onShoot();
        }

        // Ultimate Activation
        if (keys.KeyX && this.player.ultCooldown <= 0) {
            this.activateUltimate();
            this.player.ultCooldown = this.player.ultMax;
        }

        // Bullets update
        this.bullets.forEach((b) => b.update());
        this.bullets = this.bullets.filter(b => !b.markedForDeletion);

        // Enemy Spawning
        this.spawnEnemies();

        // Enemy update & Collision with Player/Bullets
        this.updateEnemies();
        
        // Boss Logic
        if (this.boss) {
            this.boss.update();
            this.checkBossCollisions();
            if (this.boss.hp <= 0 && this.state !== 'CLEARED') {
                this.spawnParticles(this.boss.x + this.boss.width/2, this.boss.y + this.boss.height/2, 50, '#ffaa00');
                if (window.onBossDefeat) window.onBossDefeat();
                this.state = 'CLEARED';
                // Delay modal slightly using a custom event or let main handle it
                setTimeout(() => {
                    const stageData = stages[this.currentStageIndex];
                    this.unlockedInfo.push({ title: stageData.clueTitle, text: stageData.clueText });
                    if(window.onStageCleared) window.onStageCleared(stageData);
                }, 1000);
            }
        }

        // Particles
        this.particles.forEach(p => p.update());
        this.particles = this.particles.filter(p => p.life > 0);
    }

    spawnEnemies() {
        if (this.bossSpawned) return;

        // Ensure we handle multiple waves at the same time if skipped, or just sequential
        if (this.waveIndex < this.stageConfig.waves.length) {
            let nextWave = this.stageConfig.waves[this.waveIndex];
            if (this.tick >= nextWave.time) {
                // Spawn enemies
                for(let i=0; i<nextWave.count; i++) {
                    let y = Math.random() * (this.height - 100) + 50;
                    let x = this.width + Math.random() * 200 + (i * 50); // Stagger
                    this.enemies.push(new Enemy(nextWave.type, x, y, 3));
                }
                this.waveIndex++;
            }
        }

        // Spawn Boss
        if (this.tick >= this.stageConfig.bossTime && !this.bossSpawned) {
            this.bossSpawned = true;
            this.boss = new Boss(this.stageConfig.bossType, this.width + 100, this.height/2 - 60, 100);
        }
    }

    updateEnemies() {
        this.enemies.forEach(e => {
            e.update();
            
            // Bullet Collision
            this.bullets.forEach(b => {
                if (!b.markedForDeletion && this.checkCollision(b, e)) {
                    b.markedForDeletion = true;
                    e.hp -= 1;
                    this.spawnParticles(b.x + b.width, b.y, 5, '#ffee00');
                    if (e.hp <= 0) {
                        e.markedForDeletion = true;
                        this.score += 100;
                        if (window.onEnemyKill) window.onEnemyKill();
                    }
                }
            });

            // Player Collision (Damage)
            if (this.checkCollision(this.player, e)) {
                e.markedForDeletion = true;
                this.player.hp -= 1;
                this.spawnParticles(this.player.x, this.player.y, 10, '#ff0000');
                if (window.onDamage) window.onDamage();
                if (this.player.hp <= 0) this.triggerGameOver();
            }
        });
        
        this.enemies = this.enemies.filter(e => !e.markedForDeletion);
    }

    checkBossCollisions() {
        this.bullets.forEach(b => {
            if (!b.markedForDeletion && this.checkCollision(b, this.boss)) {
                b.markedForDeletion = true;
                this.boss.hp -= 1;
                this.spawnParticles(b.x + b.width, b.y, 5, '#ff5500');
                if (window.onBossHit) window.onBossHit();
            }
        });

        if (this.checkCollision(this.player, this.boss)) {
            // Constant push back
            this.player.hp -= 1;
            this.player.x -= 100;
            this.spawnParticles(this.player.x, this.player.y, 15, '#ff0000');
            if (window.onDamage) window.onDamage();
            if (this.player.hp <= 0) this.triggerGameOver();
        }
    }

    activateUltimate() {
        this.shakeTimer = 30; // 0.5 sec shake
        this.ultActiveTimer = 60; // 1 sec ult visual duration
        if (window.onUlt) window.onUlt();
        
        let damage = 50; // Huge damage
        
        // Damage all enemies
        this.enemies.forEach(e => {
            e.hp -= damage;
            if (e.hp <= 0) {
                e.markedForDeletion = true;
                this.score += 100;
                this.spawnParticles(e.x, e.y, 10, '#00ffff');
            }
        });
        
        // Damage Boss
        if (this.boss) {
            this.boss.hp -= damage;
            this.spawnParticles(this.boss.x, this.boss.y, 30, '#00ffff');
        }
    }

    spawnParticles(x, y, count, color) {
        for(let i=0; i<count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    checkCollision(rect1, rect2) {
        return (
            rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.y + rect1.height > rect2.y
        );
    }

    triggerGameOver() {
        this.state = 'GAMEOVER';
        if (window.onGameOver) window.onGameOver();
    }

    draw() {
        this.ctx.save();
        
        // Screen Shake
        if (this.shakeTimer > 0) {
            let sx = (Math.random() - 0.5) * 15;
            let sy = (Math.random() - 0.5) * 15;
            this.ctx.translate(sx, sy);
        }

        // Draw Background
        this.ctx.fillStyle = this.stageConfig ? this.stageConfig.bgColor : '#000';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Draw Stars/Clouds (Scrolling)
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        for(let i=0; i<30; i++) {
            let cx = ((i * 150) + this.bgScroll * 0.5) % (this.width + 100);
            if(cx < -100) cx += this.width + 100; // Rap around visually based on logic
            let cy = 50 + (i * 30) % this.height;
            this.ctx.fillRect(cx, cy, 40 + (i%3)*20, 10 + (i%2)*5);
        }

        // Ultimate Visuals Foreground
        if (this.ultActiveTimer > 0) {
            if (this.ultType === 'mandu') {
                // Claw Slash
                this.ctx.strokeStyle = `rgba(255, 0, 0, ${this.ultActiveTimer/60})`;
                this.ctx.lineWidth = 15;
                for(let i=0; i<3; i++) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.width, this.height * 0.2 + i*150);
                    this.ctx.lineTo(0, this.height * 0.8 - i*50);
                    this.ctx.stroke();
                }
            } else {
                // Giant Shark
                let progress = 1 - (this.ultActiveTimer / 60);
                
                if (luckyUltImg.complete && luckyUltImg.naturalWidth > 0) {
                    let sharkW = luckyUltImg.naturalWidth;
                    let sharkH = luckyUltImg.naturalHeight;
                    // Scale to fit full height of screen
                    let scale = (this.height * 1.2) / sharkH;
                    
                    // Slide in from bottom left to center right
                    let sharkX = -this.width/2 + (progress * this.width * 1.5);
                    let sharkY = this.height/2 - (sharkH*scale)/2 + (1-progress)*100;
                    
                    this.ctx.globalCompositeOperation = 'multiply'; // Removes the white background!
                    this.ctx.globalAlpha = this.ultActiveTimer / 60;
                    this.ctx.drawImage(luckyUltImg, sharkX, sharkY, sharkW * scale, sharkH * scale);
                    this.ctx.globalCompositeOperation = 'source-over';
                    this.ctx.globalAlpha = 1;

                } else {
                    // Fallback primitive
                    this.ctx.fillStyle = `rgba(0, 100, 255, ${this.ultActiveTimer/60})`;
                    this.ctx.beginPath();
                    this.ctx.moveTo(0, this.height);
                    this.ctx.lineTo(this.width, this.height/2);
                    this.ctx.lineTo(0, 0);
                    this.ctx.fill();
                    
                    // Teeth
                    this.ctx.fillStyle = 'white';
                    for(let i=0; i<10; i++) {
                        this.ctx.beginPath();
                        this.ctx.moveTo(0, i * (this.height/10));
                        this.ctx.lineTo((this.ultActiveTimer/60) * 100, i * (this.height/10) + 20);
                        this.ctx.lineTo(0, i * (this.height/10) + 40);
                        this.ctx.fill();
                    }
                }
            }
        }

        // Entities
        this.particles.forEach(p => p.draw(this.ctx));
        this.bullets.forEach(b => b.draw(this.ctx));
        this.enemies.forEach(e => e.draw(this.ctx));
        if (this.boss) this.boss.draw(this.ctx);
        if (this.state === 'PLAYING') this.player.draw(this.ctx);

        this.ctx.restore();
    }
}
