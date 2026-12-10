let {init, initKeys, keyPressed, Sprite, GameLoop} = kontra;

let{canvas,context}=init('gameCanvas');

initKeys();

const balconyWidth = 140;

let floor = Sprite ({
    x:0,
    y:canvas.height - 40,
    width:canvas.width,
    height:40,
    color:'#00F0FF'
});

let snow = Sprite({
    width:32,
    height:56,
    x: canvas.width / 2 - 16,
    y: floor.y - 56,
    color: '#FCEE0A',
    speed: 6,
    dy:0,
    gravity: 0.8,
    jumpForce:-22,
    isGrounded:false
});

let loop = GameLoop({
    update: function(){
        if (keyPressed('arrowleft') || keyPressed('a')){
            snow.x -= snow.speed;
        }
        if (keyPressed('arrowright') || keyPressed('d')){
            snow.x += snow.speed;
        }
        
        if (snow.x < balconyWidth) {
            snow.x = balconyWidth;
        }
        if (snow.x > canvas.width - balconyWidth - snow.width){
            snow.x = canvas.width - balconyWidth - snow.width;
        }
        
        if ((keyPressed('space') || keyPressed('arrowup') || keyPressed('w')) && snow.isGrounded == true ){
            snow.dy = snow.jumpForce;
            snow.isGrounded = false;
        }

        snow.dy += snow.gravity;
        snow.y += snow.dy;

        if(snow.y + snow.height >= floor.y){
            snow.y = floor.y - snow.height;
            snow.dy = 0;
            snow.isGrounded = true;
        } 

    },

    render: function(){
        floor.render();
        snow.render();
    }
});

loop.start();
