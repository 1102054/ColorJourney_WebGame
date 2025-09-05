import { controller } from "./controller.js"

//全域變數
// ==== keyboard ====
let keyA, keyW, keyS, keyD;
let cursors;//按鍵

let player,
    oranges,
    orange,
    newOrange,
    basket;

let orange_count = 0;
let audio_pick;
let btn_re;
// let panda, dog;


export default class scene4 extends Phaser.Scene {
    constructor() {
        super({ key: 'scene4' });
        this.collectedElements = 0;
    }

    preload() {
        this.load.spritesheet('panda', './assets/Player/pandaSprite.png', { frameWidth: 724, frameHeight: 950 });
        this.load.image('orange', './assets/obj/orange.png');
        this.load.image('basket', './assets/obj/basket.png');
        this.load.audio('pick', './assets/pick.mp3');
        this.load.image('win', './assets/cover/WIN.png');
    }

    create() {
        player = this.physics.add.sprite(100, 450, 'panda');
        player.setScale(0.04)
            .setBounce(0.2)
            .setCollideWorldBounds(true)
            .setDepth(3);

        basket = this.physics.add
            .sprite(496 / 2, 272, 'basket')
            .setCollideWorldBounds(true)
            .setImmovable(true)
            .setScale(0.15)
            .setBounce(1);


        //orange生成
        oranges = this.physics.add.group();
        const minDistance = 45; // 最小距离
        const padding = 31; // 边界内边距

        for (let i = 0; i < 5; i++) {
            let x, y;
            let overlapping = true;

            // 检查新生成的橙子与现有橙子之间的距离和边界
            while (overlapping) {
                x = Phaser.Math.Between(padding, 496 - padding);
                y = Phaser.Math.Between(45, 272 - 90);
                overlapping = false;

                // 检查与现有橙子的距离
                oranges.children.iterate((child) => {
                    if (Phaser.Math.Distance.Between(x, y, child.x, child.y) < minDistance) {
                        overlapping = true;
                    }
                });

                // 检查与边界的距离
                if (
                    x < padding ||
                    y < padding ||
                    x > 496 - padding ||
                    y > 272 - padding
                ) {
                    overlapping = true;
                }
            }

            //大小問題 800*600 但是我們的場景是496*272 可能需要調整一下

            orange = oranges.create(x, y, 'orange');
            orange.setScale(1);
            orange.setDepth(0);
            this.physics.world.enable(orange);
            orange.body.setAllowGravity(false);
            orange.body.setImmovable(true);
        }

        // take orange
        this.physics.add.overlap(player, oranges, this.take, null, this);

        // pick orange
        this.physics.add.overlap(basket, oranges, this.pick, null, this);

        // anims area
        this.anims.create({
            key: 'left',
            frames: this.anims.generateFrameNumbers('panda', { start: 0, end: 3 }),
            frameRate: 10,
            repeat: -1
        });
        this.anims.create({
            key: 'turn',
            frames: [{ key: 'panda', frame: 4 }],
            frameRate: 20
        });
        this.anims.create({
            key: 'right',
            frames: this.anims.generateFrameNumbers('panda', { start: 5, end: 8 }),
            frameRate: 10,
            repeat: -1
        });
        player.anims.play('left', true);

        cursors = this.input.keyboard.createCursorKeys();
        keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
        keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
        keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);


        // 板子
        this.board = this.add.sprite(this.cameras.main.scrollX, this.cameras.main.scrollY, 'board')
            .setScale(1, 0.4)
            .setOrigin(0, 0)
            .setDepth(2);
        this.text0 = this.add.text(0, 0, ' NEED ', { fontSize: '16px', fill: '#503100' }).setDepth(2);
        this.text1 = this.add.text(0, 0, orange_count + '/15 ', { fontSize: '12px', fill: '#503100' }).setDepth(2);
        this.boardorange = this.add.image(0, 0, 'orange')
            .setScale(1).setDepth(2);

        // 音樂
        audio_pick = this.sound.add('pick');

        //Back
        this.input.keyboard.on('keydown', function (event) {
            if (event.key === 's' && cursors.down.isDown) {
                console.log("Back");
                this.scene.start('scene2');
            }
        }, this);

    }

    //win
    collectElement() {
        if (orange_count === 15) {
            this.collectedElements += 1;
            console.log(orange_count);
            console.log("check4");
        }
    }

    update() {
        this.board.setPosition(this.cameras.main.scrollX, this.cameras.main.scrollY);
        this.text0.setPosition(this.cameras.main.scrollX + 20, this.cameras.main.scrollY + 3);

        this.boardorange.setPosition(this.cameras.main.scrollX + 30, this.cameras.main.scrollY + 30);
        this.text1.setPosition(this.cameras.main.scrollX + 55, this.cameras.main.scrollY + 25);

        this.text1.setText(orange_count + '/15 '); if (orange_count > 15) { orange_count = 15 };

        if (keyA.isDown) {
            player.setVelocityX(-160);
            player.setVelocityY(0);
            player.anims.play('left', true);
        } else if (keyD.isDown) {
            player.setVelocityX(160);
            player.setVelocityY(0);
            player.anims.play('right', true);
        } else if (keyW.isDown) {
            player.setVelocityX(0);
            player.setVelocityY(-160);
            player.anims.play('turn', true);
        } else if (keyS.isDown) {
            player.setVelocityX(0);
            player.setVelocityY(160);
            player.anims.play('turn', true);
        } else {
            player.setVelocityX(0);
            player.setVelocityY(0);
            player.anims.play('turn', true);
        }

        if (cursors.up.isDown && player.body.touching.down) {// 沒有player.body.touching.down會直接升天
            player.setVelocityY(-330);
        }

        // keyboard_move
        if (cursors.left.isDown) {
            moveBasketLeft();
        } else if (cursors.right.isDown) {
            moveBasketRight();
        } else {
            basket.setVelocityX(0);
        }

        //orange
        oranges.children.iterate((orange) => {
            if (orange.y > 272) {
                orange.destroy(true);
                this.again();
            }
        });

        if (this.collectedElements === 1 &&
            this.scene.get('scene1').collectedElements === 1 &&
            this.scene.get('scene2').collectedElements === 1 &&
            this.scene.get('scene3').collectedElements === 1) 
            
            {
            this.over = this.physics.add.staticSprite(240, 125, 'win');
            this.over.setScale(0.35);
            this.over.setDepth(6);

            btn_re = this.physics.add.staticSprite(248, 250, 'restart');
            btn_re.setScale(0.1);
            btn_re.setDepth(7);
            btn_re.setInteractive();

            btn_re.setInteractive()
            btn_re.on('pointerup', () => {
                window.location.reload(); // 點擊按鈕後進入遊戲的第一個場景
            });
            console.log('check')
        }
    }

    take(player, orange) {
        orange.setVelocityY(75);
        // console.log(orange);
    }

    pick(basket, orange) {
        orange.destroy(true, true);
        orange_count += 1;
        audio_pick.play();
        // 在延迟结束时生成新橙子
        const delay = 1000; // 5秒的延迟时间（以毫秒为单位）
        this.time.addEvent({
            delay: delay,
            callback: function () {
                this.again.call(this);
            },
            callbackScope: this
        });
        this.collectElement();
    }

    again() {
        let overlapping = true;
        let x, y;

        // 检查新生成的橙子与现有橙子之间的距离和边界
        while (overlapping) {
            x = Phaser.Math.Between(31, 496 - 31);
            y = Phaser.Math.Between(45, 272 - 90);
            overlapping = false;

            // 检查与现有橙子的距离
            oranges.children.iterate((child) => {
                if (Phaser.Math.Distance.Between(x, y, child.x, child.y) < 45) {
                    overlapping = true;
                }
            });

            // 检查与边界的距离
            if (
                x < 50 ||
                y < 50 ||
                x > 446 ||
                y > 222
            ) {
                overlapping = true;
            }
        }


        // console.log(this);
        newOrange = oranges.create(x, y, 'orange');
        newOrange.setScale(0);
        
        this.physics.world.enable(newOrange);
        newOrange.body.setAllowGravity(false);
        newOrange.body.setImmovable(true);

        // 使用Tween來實現漸增的縮放效果
        this.tweens.add({
            targets: newOrange,
            scale: 1, // 目標縮放值為1
            duration: 1000, // 縮放的持續時間（毫秒）
            ease: 'Linear', // 縮放的過渡效果
        });


    }

}

function moveBasketLeft() {
    basket.setVelocityX(-250);
}
function moveBasketRight() {
    basket.setVelocityX(250);
}