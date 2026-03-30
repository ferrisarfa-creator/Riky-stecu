const startBtn = document.getElementById("startBtn")
const menu = document.getElementById("menu")
const gameArea = document.getElementById("gameArea")
const scoreText = document.getElementById("score")
const timerText = document.getElementById("timer")
const highScoreText = document.getElementById("highScoreText")

const gameOverScreen = document.getElementById("gameOverScreen")
const finalScore = document.getElementById("finalScore")
const gameOverHighScore = document.getElementById("gameOverHighScore")
const gameOverText = document.getElementById("gameOverText")
const restartBtn = document.getElementById("restartBtn")

const columns = [
    document.getElementById("col1"),
    document.getElementById("col2"),
    document.getElementById("col3"),
    document.getElementById("col4")
]

let score = 0
let time = 20
let gameRunning = false
let timerInterval = null
let timerStarted = false

// High score
let highScore = localStorage.getItem("highScore") || 0
highScoreText.innerText = "High Score: " + highScore

// Audio preload
const hitSound = document.getElementById("hitAudio")
const wrongSound = document.getElementById("wrongAudio")

startBtn.onclick = startGame
restartBtn.onclick = startGame

function startGame(){
    menu.style.display="none"
    gameArea.style.display="flex"
    gameOverScreen.style.display="none"
    score = 0
    time = 20
    gameRunning = true
    timerStarted = false
    scoreText.innerText="Score: 0"
    timerText.innerText="Time: 20"
    columns.forEach(col => col.innerHTML="")

    // baris awal
    for(let i=0;i<7;i++){
        if(i===0){
            addEmptyRow()  // baris paling bawah kosong
        } else {
            addRowTop()
        }
    }
}

// tambah baris kosong
function addEmptyRow(){
    columns.forEach(col=>{
        const tile=document.createElement("div")
        tile.classList.add("tile")
        col.prepend(tile)
    })
}

// fungsi cek baris paling bawah aktif di seluruh grid
function getBottomActiveRowIndex() {
    let maxRows = Math.max(...columns.map(col => col.children.length))
    for (let i = maxRows-1; i >=0; i--) {
        if (columns.some(col => col.children[i] && col.children[i].classList.contains("active"))) {
            return i
        }
    }
    return -1
}

function addRowTop(){
    let random = Math.floor(Math.random()*4)
    columns.forEach((col,index)=>{
        const tile=document.createElement("div")
        tile.classList.add("tile")
        if(index===random){
            tile.classList.add("active")
        }
        tile.onclick=function(){
            if(!gameRunning) return
            if(!timerStarted){
                startTimer()
                timerStarted = true
            }

            const colTiles = Array.from(tile.parentElement.children)
            const tileRow = colTiles.indexOf(tile)
            const bottomRow = getBottomActiveRowIndex()

            // validasi: hanya baris paling bawah aktif di seluruh grid yang boleh ditekan
            if(tileRow !== bottomRow || !tile.classList.contains("active")){
                tile.classList.add("wrong")
                wrongSound.currentTime = 0
                wrongSound.play()
                setTimeout(()=>{
                    tile.classList.remove("wrong")
                    triggerGameOver()
                },200)
                return
            }

            // klik benar
            tile.classList.remove("active")
            tile.classList.add("hit")
            hitSound.currentTime = 0
            hitSound.play()
            score++
            scoreText.innerText="Score: "+score
            removeBottomRow()
            addRowTop()
        }
        col.prepend(tile)
    })
}

function removeBottomRow(){
    columns.forEach(col=>{
        if(col.lastChild){
            col.removeChild(col.lastChild)
        }
    })
}

function startTimer(){
    if(timerInterval) clearInterval(timerInterval)
    timerInterval = setInterval(()=>{
        if(!gameRunning) return
        time--
        timerText.innerText="Time: "+time
        if(time<=0){
            clearInterval(timerInterval)
            triggerGameOver("time")
        }
    },1000)
}

// triggerGameOver dengan parameter type
function triggerGameOver(type="fail"){
    if(!gameRunning) return
    gameRunning=false
    clearInterval(timerInterval)

    gameOverText.innerText = type==="time" ? "Time Up!" : "Game Over!"
    finalScore.innerText="Score: "+score

    // update high score
    if(score > highScore){
        highScore = score
        localStorage.setItem("highScore", highScore)
        highScoreText.innerText = "High Score: " + highScore
    }

    gameOverHighScore.innerText = "High Score: " + highScore

    gameOverScreen.style.display="flex"
    gameArea.style.display="none"
    menu.style.display="none"
}