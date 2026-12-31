namespace SpriteKind {
    export const Crystal = SpriteKind.create()
    export const FrozenEnemy = SpriteKind.create()
}

let freezeCharges = 1
let timeFrozen = false
let wave = 1

// Arena setup with visible score and 5 hearts
scene.setBackgroundColor(15)
effects.starField.startScreenEffect()
info.setLife(5)
info.setScore(0)
info.changeScoreBy(1)
info.changeScoreBy(-1)

// Player Time-Runner sprite
let runner = sprites.create(img`
    . . . . 9 9 9 9 9 9 . . . .
    . . . 9 6 6 6 6 6 6 9 . . .
    . . 9 6 1 1 6 6 1 1 6 9 . .
    . . 9 6 6 6 6 6 6 6 6 9 . .
    . . . 9 9 9 9 9 9 9 9 . . .
    . 6 6 9 9 1 1 1 1 9 9 6 6 .
    6 9 9 9 1 9 9 9 9 1 9 9 9 6
    6 9 . 9 1 9 9 9 9 1 9 . 9 6
    . . . 9 9 9 9 9 9 9 9 . . .
    . . . 6 6 . . . . 6 6 . . .
    . . . 9 9 . . . . 9 9 . . .
`, SpriteKind.Player)
controller.moveSprite(runner, 115, 115)
runner.setStayInScreen(true)
runner.sayText("A = FREEZE!", 1500)

// Spawn glowing Time Crystals to collect
function spawnCrystal() {
    let crystal = sprites.create(img`
        . . . . 9 9 . . . .
        . . . 9 1 1 9 . . .
        . . 9 1 6 6 1 9 . .
        . 9 1 6 1 1 6 1 9 .
        . . 9 1 6 6 1 9 . .
        . . . 9 1 1 9 . . .
        . . . . 9 9 . . . .
    `, SpriteKind.Crystal)
    crystal.setPosition(randint(14, 146), randint(14, 106))
}

spawnCrystal()
spawnCrystal()

// Collect Time Crystal (+15 pts & +1 Freeze Charge)
sprites.onOverlap(SpriteKind.Player, SpriteKind.Crystal, function (sprite, crystal) {
    crystal.destroy(effects.confetti, 200)
    music.baDing.play()
    info.changeScoreBy(15)
    if (freezeCharges < 3) {
        freezeCharges += 1
        runner.sayText("FREEZE x" + freezeCharges, 800)
    } else {
        runner.sayText("MAX CHARGE!", 700)
    }
    spawnCrystal()
})

// Button A: Chrono-Freeze Pulse (freezes enemies so you can smash them!)
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (freezeCharges > 0 && !timeFrozen) {
        freezeCharges += -1
        timeFrozen = true
        music.powerUp.play()
        scene.cameraShake(3, 200)
        runner.startEffect(effects.rings, 500)
        runner.sayText("TIME FROZEN!", 1000)

        for (let enemy of sprites.allOfKind(SpriteKind.Enemy)) {
            enemy.follow(null)
            enemy.setVelocity(0, 0)
            enemy.setKind(SpriteKind.FrozenEnemy)
            enemy.setImage(img`
                . . . . 9 9 9 9 9 9 . . . .
                . . . 9 1 1 1 1 1 1 9 . . .
                . . 9 1 8 8 1 1 8 8 1 9 . .
                . . 9 1 1 1 1 1 1 1 1 9 . .
                . . . 9 9 9 9 9 9 9 9 . . .
                . 9 9 9 9 1 1 1 1 9 9 9 9 .
                9 1 1 9 1 9 9 9 9 1 9 1 1 9
                9 1 . 9 1 9 9 9 9 1 9 . 1 9
                . . . 9 9 9 9 9 9 9 9 . . .
                . . . 9 9 . . . . 9 9 . . .
                . . . 1 1 . . . . 1 1 . . .
            `)
        }

        pause(3000)
        timeFrozen = false

        // Unfreeze any surviving enemies
        for (let frozen of sprites.allOfKind(SpriteKind.FrozenEnemy)) {
            frozen.setKind(SpriteKind.Enemy)
            frozen.follow(runner, 38 + wave * 2)
            frozen.setImage(img`
                . . . . 2 2 2 2 2 2 . . . .
                . . . 2 a a a a a a 2 . . .
                . . 2 a 5 5 a a 5 5 a 2 . .
                . . 2 a a a a a a a a 2 . .
                . . . 2 2 2 2 2 2 2 2 . . .
                . 2 2 2 2 a a a a 2 2 2 2 .
                2 a a 2 a 2 2 2 2 a 2 a a 2
                2 a . 2 a 2 2 2 2 a 2 . a 2
                . . . 2 2 2 2 2 2 2 2 . . .
                . . . 2 2 . . . . 2 2 . . .
                . . . a a . . . . a a . . .
            `)
        }
    } else if (freezeCharges == 0) {
        runner.sayText("NO CHARGE!", 500)
    }
})

// Smash frozen enemies for +30 points each!
sprites.onOverlap(SpriteKind.Player, SpriteKind.FrozenEnemy, function (sprite, frozen) {
    frozen.destroy(effects.disintegrate, 250)
    music.smallCrash.play()
    scene.cameraShake(2, 120)
    info.changeScoreBy(30)
})

// Spawn new Shadow Clones every 3.5 seconds
game.onUpdateInterval(3500, function () {
    if (!timeFrozen) {
        wave += 1
        let clone = sprites.create(img`
            . . . . 2 2 2 2 2 2 . . . .
            . . . 2 a a a a a a 2 . . .
            . . 2 a 5 5 a a 5 5 a 2 . .
            . . 2 a a a a a a a a 2 . .
            . . . 2 2 2 2 2 2 2 2 . . .
            . 2 2 2 2 a a a a 2 2 2 2 .
            2 a a 2 a 2 2 2 2 a 2 a a 2
            2 a . 2 a 2 2 2 2 a 2 . a 2
            . . . 2 2 2 2 2 2 2 2 . . .
            . . . 2 2 . . . . 2 2 . . .
            . . . a a . . . . a a . . .
        `, SpriteKind.Enemy)
        clone.setPosition(randint(0, 1) == 0 ? 5 : 155, randint(10, 110))
        clone.follow(runner, Math.min(80, 38 + wave * 2))
    }
})

// Survival points every second
game.onUpdateInterval(1000, function () {
    info.changeScoreBy(2)
})

// Taking damage from an active Shadow Clone
sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (sprite, enemy) {
    enemy.destroy(effects.fire, 250)
    scene.cameraShake(4, 200)
    music.zapped.play()
    info.changeLifeBy(-1)
})
