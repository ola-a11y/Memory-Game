const startOverlay = document.getElementById('start-overlay');
const startBtn = document.getElementById('start-now-btn');
const nameInput = document.getElementById('name-input');
const attemptsInput = document.getElementById('attempts-input');
const nameError = document.getElementById('name-error');
const attemptsError = document.getElementById('attempts-error');
const controlButtons = document.querySelector(".control-buttons");
const playerNameSpan = document.querySelector(".name span");
const allowedTriesSpan = document.querySelector(".allowed-tries span");
const triesSpan = document.querySelector('.tries span');
const blocksContainer = document.querySelector(".memory-game-blocks");
const blocks = Array.from(blocksContainer.children);


let totalAllowedAttempts = 0;
let playerName = 'Unknown';
const duration = 1000; 


const flipSynth = new Tone.Synth({
    oscillator: { type: 'sine' },
    envelope: { attack: 0.005, decay: 0.1, sustain: 0, release: 0.1 }
}).toDestination();


const winSynth = new Tone.Synth({
    oscillator: { type: 'triangle' }, 
    envelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.2 }
}).toDestination();

const loseSynth = new Tone.Synth({
    oscillator: { type: 'square' },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.2 }
}).toDestination();


function playFlipSound() {
    flipSynth.triggerAttackRelease('G5', '16n', Tone.now()); 
}

function playWinSound() {
    winSynth.triggerAttackRelease('C5', '8n', Tone.now());
    winSynth.triggerAttackRelease('G5', '8n', Tone.now() + 0.2);
}

function playLoseSound() {
    loseSynth.triggerAttackRelease('C3', '8n', Tone.now()); 
}




controlButtons.onclick = function () {
startOverlay.classList.add('visible');
};

startBtn.onclick = function () {
validateAndStart();
};

nameInput.addEventListener('keydown', (e) => {
if (e.key === 'Enter') {

attemptsInput.focus();
}
});
attemptsInput.addEventListener('keydown', (e) => {
if (e.key === 'Enter') {

validateAndStart();
}
});


async function validateAndStart() {

const nameVal = nameInput.value.trim();
const attemptsVal = attemptsInput.value.trim();

nameError.classList.remove('active');
nameInput.classList.remove('invalid');
attemptsError.classList.remove('active');
attemptsInput.classList.remove('invalid');

// 3. Validate data
let isValid = true;

// Validate Name
if (nameVal === "") {
    nameError.textContent = 'Please enter your name.';
    nameError.classList.add('active');
    nameInput.classList.add('invalid');
    isValid = false;
}

// Validate Attempts
const attemptsNum = parseInt(attemptsVal);
if (attemptsVal === "" || isNaN(attemptsNum) || attemptsNum <= 0) {
    attemptsError.textContent = 'Please enter a valid number greater than 0.';
    attemptsError.classList.add('active');
    attemptsInput.classList.add('invalid');
    isValid = false;
}

if (isValid) {
    await Tone.start();
    
    playerName = nameVal;
    totalAllowedAttempts = attemptsNum;
    
    playerNameSpan.innerHTML = playerName;
    allowedTriesSpan.innerHTML = totalAllowedAttempts;
    
    startOverlay.classList.remove('visible');
    controlButtons.remove();
 
    initializeGame();
}


}

function initializeGame() {
// Create Range Of Keys
let orderRange = Array.from(Array(blocks.length).keys());


shuffle(orderRange);

// Add Order Css Property To Game Blocks
blocks.forEach((block, index) => {
    block.style.order = orderRange[index];
    block.addEventListener('click', function () {
        flipBlock(block);
    });
});


}

// Flip Block Function
function flipBlock(selectedBlock) {

playFlipSound();
if (selectedBlock.classList.contains('has-match')) {
    return;
}

// Add Class is-flipped
selectedBlock.classList.add('is-flipped');

// Collect All *unmatched* Flipped Cards
let allFlippedBlocks = blocks.filter(flippedBlock => 
    flippedBlock.classList.contains('is-flipped') && 
    !flippedBlock.classList.contains('has-match')
);

// If Theres Two Selected Blocks
if (allFlippedBlocks.length === 2) {
    // Stop Clicking Function
    stopClicking();
    // Check Matched Block Function
    checkMatchedBlocks(allFlippedBlocks[0], allFlippedBlocks[1]);
}
}

// Stop Clicking Function
function stopClicking() {
blocksContainer.classList.add('no-clicking');
setTimeout(() => {
blocksContainer.classList.remove('no-clicking');
}, duration);
}

// Check Matched Block 
function checkMatchedBlocks(firstBlock, secondBlock) {
let currentWrongTries = parseInt(triesSpan.innerHTML);

if (firstBlock.dataset.technology === secondBlock.dataset.technology) {

    firstBlock.classList.add('has-match');
    secondBlock.classList.add('has-match');

    let allMatched = blocks.every(block => block.classList.contains('has-match'));
    if (allMatched) {
        setTimeout(() => {
            playWinSound();
            showEndGamePopup('win', ` Congratulations, ${playerName}! You Won! `);
        }, 1000); 
    }

} else {
    currentWrongTries++; 
    triesSpan.innerHTML = currentWrongTries;

    setTimeout(() => {
        firstBlock.classList.remove('is-flipped');
        secondBlock.classList.remove('is-flipped');
    }, duration);

    if (currentWrongTries >= totalAllowedAttempts) {
        setTimeout(() => {
            playLoseSound()
            showEndGamePopup('lose', `GAME OVER! You reached ${currentWrongTries} wrong tries.`);
        }, duration);
    }
}


}

function shuffle(array) {
let current = array.length,
temp,
random;
while (current > 0) {
random = Math.floor(Math.random() * current);
current--;
temp = array[current];
array[current] = array[random];
array[random] = temp;
}
return array;
}

// Show End Game Popup Function
function showEndGamePopup(status, message) {
blocksContainer.classList.add('no-clicking');


let overlay = document.createElement('div');
overlay.className = 'game-over-overlay';

let popup = document.createElement('div');
popup.className = 'game-over-popup';

popup.classList.add(status); 

popup.innerHTML = `<h2>${message}</h2>`;

let restartButton = document.createElement('span');
restartButton.className = 'restart-button';
restartButton.innerHTML = 'Play Again';
restartButton.onclick = () => location.reload(); 

popup.appendChild(restartButton);
overlay.appendChild(popup);
document.body.appendChild(overlay);

}









