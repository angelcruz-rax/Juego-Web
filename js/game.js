let {init, initKeys, keyPressed, Sprite, GameLoop, load, imageAssets} = kontra;

let{canvas,context}=init('gameCanvas');

context.imageSmoothingEnabled = false;

initKeys();

window.addEventListener('keydown',function(e){
    if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
        e.preventDefault();
    }
})

const balconyWidth = 140;
const enemies=[];
const bullets = [];
let enemySpawnTimer = 0;
let enemySpawnInterval = 120;
let bulletX;
let bulletDir;
let lives = 5;
let score = 0;
let gameOver = false;

let background;

let floor = Sprite ({
    x:0,
    y:canvas.height - 28,
    width:canvas.width,
    height:40
});

let leftBalcony = Sprite({
    width: 195,
    height: 16,
    y: 352,
    x: 0,
})

let rightBalcony = Sprite({
    width: 195,
    height: 16,
    y: 352,
    x: canvas.width - 195
})

let snow = Sprite({
    width:32,
    height:56,
    x: canvas.width / 2 - 16,
    y: floor.y - 56,
    //color: '#FCEE0A',
    speed: 6,
    dy:0,
    gravity: 0.8,
    jumpForce:-18,
    isGrounded:false,
    facing: 1,
    isAttacking: false,
    attackTimer: 0,
    attackCooldown: 0,
    render: function() {
        if (this.image) {
            context.drawImage(this.image, -37, -32, 108, 108);
        }
    }
});


let slash = Sprite({
    width: 48,
    height: 44,

    render: function(){
        context.save()
        context.beginPath();
        if (snow.facing == 1){
            context.arc(0, slash.height / 2, 36, -Math.PI / 2, Math.PI / 2, false)
        }else{
            context.arc(slash.width, slash.height / 2, 36, -Math.PI / 2, Math.PI / 2, true)
        }

        context.lineCap = 'round';
        context.strokeStyle = '#00F0FF';
        context.lineWidth = 10;
        context.shadowColor = '#00F0FF'
        context.shadowBlur = 12
        context.stroke()
        context.strokeStyle = '#FFFFFF'
        context.lineWidth = 3;
        context.stroke();

        context.restore()
    },
})

let loop = GameLoop({

    update: function(){

        if (gameOver){
            if (keyPressed('r') || keyPressed('enter')){
                lives = 5;
                score = 0;
                gameOver = false;
                enemySpawnInterval = 120;
                enemySpawnTimer = 0;
                enemies.length = 0;
                bullets.length = 0;
                snow.x = canvas.width / 2 - 16;
                snow.y = floor.y - 56;
                snow.dy = 0;
                snow.isAttacking = false;
            }
            return;
        }

        if (keyPressed('arrowleft') || keyPressed('a')){
            snow.x -= snow.speed;
            snow.facing = -1
            snow.image = imageAssets['assets/prota1'];
        }
        if (keyPressed('arrowright') || keyPressed('d')){
            snow.x += snow.speed;
            snow.facing = 1
            snow.image = imageAssets['assets/prota2'];
        }

        if ((keyPressed('arrowup') || keyPressed('w')) && snow.isGrounded === true) {
            if (snow.y < 400) {
                snow.dy = -17;
            } else {
                snow.dy = snow.jumpForce;
            }
            snow.isGrounded = false;
        }
        
        if (snow.x < balconyWidth) {
            snow.x = balconyWidth;
        }
        if (snow.x > canvas.width - balconyWidth - snow.width){
            snow.x = canvas.width - balconyWidth - snow.width;
        }

        snow.dy += snow.gravity;
        snow.y += snow.dy;

        snow.isGrounded = false;

        if(snow.y + snow.height >= floor.y){
            snow.y = floor.y - snow.height;
            snow.dy = 0;
            snow.isGrounded = true;
        }

        let balconies = [leftBalcony, rightBalcony];
        balconies.forEach(function(balcony){
            if ((snow.dy >= 0) && ((snow.x + snow.width > balcony.x) && (snow.x < balcony.x + balcony.width)) && ((snow.y + snow.height) - snow.dy <= balcony.y) && (snow.y + snow.height >= balcony.y) && (!keyPressed('arrowdown') && !keyPressed('s') )){
                snow.y = balcony.y - snow.height;
                snow.dy = 0;
                snow.isGrounded = true;
            }
        });

        //ataque

        if (snow.attackCooldown > 0){
            snow.attackCooldown -= 1;
        }

        if (keyPressed('space') && !snow.isAttacking && snow.attackCooldown <= 0){
            slash.dir = snow.facing
            snow.isAttacking = true;
            snow.attackTimer = 8;
            snow.attackCooldown = 20;
        }
        
        if(snow.isAttacking){
            slash.y = snow.y - 8;
            if(snow.facing == 1){
                slash.x = snow.x + snow.width
            }else{
                slash.x = snow.x - slash.width
            }
            snow.attackTimer -= 1;
            if (snow.attackTimer <= 0){
                snow.isAttacking = false
            }
        }

        //enemigos
        enemySpawnTimer += 1;

        if (enemySpawnTimer >= enemySpawnInterval){
            enemySpawnTimer = 0;
            let side = Math.random() < 0.5;
            let heigh = Math.random() < 0.5;
            
            let spawnX;
            if (side){
                spawnX = 20
            }else{
                spawnX = canvas.width - 52
            }

            let spawnY;
            if (heigh){
                spawnY = leftBalcony.y - 56
            }else{
                spawnY = floor.y - 56
            }

            let enemyImg = side ? imageAssets['assets/enemyR'] : imageAssets['assets/enemyL'];

            let newenemy = Sprite({
                x: spawnX,
                y: spawnY,
                width: 32,
                height: 56,
                image: enemyImg,
                speed: 2,
                shootTimer: 75,
                side,
                render: function() {
                    if (this.image) {
                        context.drawImage(this.image, -10, -14 , 52, 78);
                    }
                }
            });


            enemies.push(newenemy);
        }

        for (let i = enemies.length - 1; i >= 0; i--){
            let newenemy = enemies [i];
            if (newenemy.side && newenemy.x < 125){
                newenemy.x += newenemy.speed
            }else if (newenemy.side == false && newenemy.x > canvas.width - 125 - newenemy.width ){
                newenemy.x -= newenemy.speed
            }

            if (snow.isAttacking && slash.x < newenemy.x + newenemy.width && slash.x + slash.width > newenemy.x && slash.y < newenemy.y + newenemy.height && slash.y + slash.height > newenemy.y){
                enemies.splice(i, 1);
                continue
                score += 1;
                if (enemySpawnInterval > 45){
                    enemySpawnInterval -= 2;
                }
            }

            //balas

                        newenemy.shootTimer -= 1;
            if (newenemy.shootTimer <= 0){
                newenemy.shootTimer = 140;
                if (newenemy.side){
                    bulletX = newenemy.x + 38;
                    bulletDir = 1;
                } else {
                    bulletX = newenemy.x - 20;
                    bulletDir = -1;
                }

            let bullet = Sprite({
                x: bulletX,
                y: newenemy.y + 13,
                width: 14,
                height: 6,
                color: '#FF003C',
                speed: 5,
                dir: bulletDir,
                reflected: false,
                render: function() {
                    context.save();
                    context.fillStyle = this.color;
                    context.shadowColor = this.color;
                    context.shadowBlur = 10;
                    context.fillRect(0, 0, this.width, this.height);
                    context.fillStyle = '#FFFFFF';
                    context.fillRect(2, 2, this.width - 4, this.height - 4);
                    context.restore();
                }
            });
            bullets.push(bullet);
            }
        }

        for (let i = bullets.length - 1; i >= 0; i--){
            let bullet = bullets[i];
            let bulletDestroyed = false;
            bullet.x += bullet.speed * bullet.dir
            //parry
            if (snow.isAttacking && !bullet.reflected && slash.x < bullet.x + bullet.width && slash.x + slash.width > bullet.x && slash.y < bullet.y + bullet.height && slash.y + slash.height > bullet.y) {
                bullet.dir *= -1
                bullet.speed = 11
                bullet.reflected = true
                bullet.color = '#00F0FF'
            }
            if (bullet.reflected){
                for (let j = enemies.length - 1; j >= 0; j--){
                    let target = enemies[j];
                    if (bullet.x < target.x + target.width && bullet.x + bullet.width > target.x && bullet.y < target.y + target.height && bullet.y + bullet.height > target.y) {
                        enemies.splice(j ,1);
                        bullets.splice(i ,1);
                        bulletDestroyed = true;
                        score += 2;
                        if (enemySpawnInterval > 45){
                            enemySpawnInterval -= 2;
                        }
                        break
                    }
                }
            }
            if (!bulletDestroyed){
                if (!bullet.reflected && snow.x < bullet.x + bullet.width && snow.x + snow.width > bullet.x && snow.y < bullet.y + bullet.height && snow.y + snow.height > bullet.y){
                    bullets.splice(i, 1);
                    lives -= 1;
                    if (lives <= 0){
                        gameOver = true;
                    }
                    bulletDestroyed = true
                }
                if (!bulletDestroyed && (bullet.x < 0 || bullet.x > canvas.width)){
                    bullets.splice(i, 1)
                }
            }
            
        }


    },

    render: function(){
        background.render();
        snow.render();
        if(snow.isAttacking){
            slash.render();
        }
        enemies.forEach(function(newenemy) { newenemy.render(); });
        bullets.forEach(function(bullet) { bullet.render(); });

        context.save()

        context.font = 'bold 20px Orbitron, sans-serif'
        context.fillStyle = '#E6F7FF'
        context.textAlign = 'left'
        context.fillText('LIVES: ' + lives, 24, 36 )
        context.fillText('KILLS: ' + score, 24, 66)

        if (gameOver){
            context.fillStyle = 'rgba(13, 2, 33, 0.78)'
            context.fillRect(0, 0, canvas.width, canvas.height)
            context.textAlign = 'center'
            context.fillStyle = '#FF003C'
            context.font = 'bold 48px Orbitron, sans-serif'
            context.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20)
            context.fillStyle = '#00F0FF'
            context.font = 'bold 22px Orbitron, sans-serif'
            context.fillText('TOTAL KILLS: ' + score, canvas.width / 2, canvas.height / 2 + 25)
            context.fillText('PRESS R OR ENTER TO RESTART', canvas.width / 2, canvas.height / 2 + 65)
        }   
        context.restore()
    }

});

load('assets/bg.jpeg', 'assets/prota1.png', 'assets/prota2.png', 'assets/enemyR.png', 'assets/enemyL.png').then(function(){
    let img = imageAssets['assets/bg'];
    background = Sprite({
        x: 0,
        y: 0,
        width: canvas.width,
        height: canvas.height,
        image: img,
        scaleX: canvas.width / img.width,
        scaleY: canvas.height / img.height
    });

    let imgSnow = imageAssets['assets/prota1'];
    snow.image = imgSnow;

    loop.start();
});


