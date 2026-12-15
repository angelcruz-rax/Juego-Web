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
let enemySpawnTimer = 0;
let enemySpawnInterval = 120;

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
    color: 'rgba(0,240,255,0.4)',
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
    color: '#FCEE0A',
    speed: 6,
    dy:0,
    gravity: 0.8,
    jumpForce:-21,
    isGrounded:false,
    facing: 1,
    isAttacking: false,
    attackTimer: 0,
    attackCooldown: 0
});

let slash = Sprite({
    width: 48,
    height: 44,

    render: function(){
        context.save()
        context.beginPath();
        if (snow.facing == 1){
            context.arc(0, slash.height / 2, 42, -Math.PI / 2, Math.PI / 2, false)
        }else{
            context.arc(slash.width, slash.height / 2, 42, -Math.PI / 2, Math.PI / 2, true)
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

        if (keyPressed('arrowleft') || keyPressed('a')){
            snow.x -= snow.speed;
            snow.facing = -1
        }
        if (keyPressed('arrowright') || keyPressed('d')){
            snow.x += snow.speed;
            snow.facing = 1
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
            slash.y = snow.y + 6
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

            let newenemy = Sprite({
            x: spawnX,
            y: spawnY,
            width: 32,
            height: 56,
            color: '#FF003C',
            speed: 2,
            shootTimer: 75,
            side
            })

            enemies.push(newenemy);
        }

        for (let i = enemies.length - 1; i >= 0; i--){
            let newenemy = enemies [i];
            if (newenemy.side && newenemy.x < 145){
                newenemy.x += newenemy.speed
            }else if (newenemy.side == false && newenemy.x > canvas.width - 145 - newenemy.width ){
                newenemy.x -= newenemy.speed
            }

            if (snow.isAttacking && slash.x < newenemy.x + newenemy.width && slash.x + slash.width > newenemy.x && slash.y < newenemy.y + newenemy.height && slash.y + slash.height > newenemy.y){
                enemies.splice(i, 1);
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
    }

});

load('assets/bg.jpeg').then(function(){            //creacion de promesa para esperar a que se cargue la imagen
    let img = imageAssets['assets/bg'];
    background = Sprite({
        x:0,
        y:0,
        width: canvas.width,
        height: canvas.height,
        image:img,
        scaleX: canvas.width / img.width,
        scaleY: canvas.height / img.height
    });

    loop.start();
});

