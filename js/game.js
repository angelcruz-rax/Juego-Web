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
});

let loop = GameLoop({

    update: function(){

        if (keyPressed('arrowleft') || keyPressed('a')){
            snow.x -= snow.speed;
        }
        if (keyPressed('arrowright') || keyPressed('d')){
            snow.x += snow.speed;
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
    },

    render: function(){
        background.render();
        snow.render();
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

