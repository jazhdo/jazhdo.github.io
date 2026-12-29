// v0.2.5
function hide(list) { for (let a = 0; a < list.length; a++) { document.querySelectorAll(list[a]).forEach(element => { element.style.display = "none"; }); }; };
function updateCounter(newCounter) {
    localStorage.setItem("Counter", newCounter);
    showCounter = newCounter;
    if (commaCounterStatus) { showCounter = commaNumber(showCounter) };
    document.getElementById("counterDisplay").innerText = showCounter;
}
function addCounter() {
    counter = Number(counter);
    counter += 1;
    updateCounter(counter);
}
function minusCounter() {
    counter -= 1;
    updateCounter(counter);
}
function resetCounter() {
    counter = 0;
    updateCounter(counter);
}
function commaCounter() {
    commaCounterStatus = !commaCounterStatus;
    document.getElementById("counterDisplay").innerText = commaCounterStatus ? commaNumber(counter) : counter;
}
function fullScreen(element) {
    element.fullscreenElement ? element.exitFullscreen() : element.requestFullscreen();
}
// Mod is '%'
function flip(number) { return String(number).split('').reverse().join(''); }
function commaNumber(oldNumber) {
    let newNumber = '';
    oldNumber = flip(oldNumber);
    for (let a = 0; a < oldNumber.length; a++) {
        if (a%3 == 0 && a != 0) { newNumber += ','; };
        newNumber += oldNumber[a];
    }
    return flip(newNumber)
}
function disableCounterPreset() {
    if (document.getElementById("counterForm").style.display == "none") {
        document.getElementById("counterSettings").style.display = "";
        document.getElementById("counterForm").style.display = "";
        document.getElementById("disableCounter").innerText = "Click to disable counter settings";
    } else if (document.getElementById("counterForm").style.display == "") {
        document.getElementById("counterSettings").style.display = "none";
        document.getElementById("counterForm").style.display = "none";
        document.getElementById("disableCounter").innerText = "Click to enable counter settings";
    }
}
function rgb2hex(r, g, b) {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    let answer = '#';
    [r, g, b].forEach((e) => {
        let digit1 = Math.floor(e/16);
        let digit2 = e%16;
        let return1, return2;
        if (digit1 <= 9) return1 = digit1;
        else if (digit1 > 9 && digit1 <= 15) return1 = letters[digit1 - 10];
        if (digit2 <= 9) return2 = digit2;
        else if (digit2 > 9 && digit2 <= 15) return2 = letters[digit2 - 10];
        answer += return1 + return2;
    });
    return answer;
}
if (!localStorage.getItem("Counter")) localStorage.setItem("Counter", 0);
let counter = Number(localStorage.getItem("Counter"));
document.getElementById("counterDisplay").innerText = counter;
console.log("Counter status:", counter);
let commaCounterStatus = false;
document.getElementById('counterForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (document.getElementById('presetCounter').value.length) {
        counter = document.getElementById('presetCounter').value;
        localStorage.setItem("Counter", counter)
        showCounter = localStorage.getItem("Counter");
        if (commaCounterStatus === true) { showCounter = commaNumber(showCounter); };
        document.getElementById("counterDisplay").innerText = showCounter;    
    } else console.log("Entered string is empty. Please enter a number.");
    document.getElementById('counterForm').reset();
});