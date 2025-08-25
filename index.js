let video = document.querySelector("video");
let recordBtnCont = document.querySelector(".record-btn-cont");
let recordBtn = document.querySelector(".record-btn");
let captureBtnCont = document.querySelector(".capture-btn-cont");
let captureBtn = document.querySelector(".capture-btn");
let transparentColor = "transparent";

let recordFlag = false;

let recorder; // store MediaRecorder instance
let chunks = []; // store media data chunks

let constraints = {
    audio: true, // enable audio for better recording support
    video: true,
};

// Access camera and mic
navigator.mediaDevices.getUserMedia(constraints)
    .then((stream) => {
        video.srcObject = stream;

        recorder = new MediaRecorder(stream);

        recorder.addEventListener("start", () => {
            chunks = [];
        });

        recorder.addEventListener("dataavailable", (e) => {
            chunks.push(e.data);
        });

        recorder.addEventListener("stop", () => {
            // convert the media chunks data to video
            let blob = new Blob(chunks, {
                type: "video/webm" // ✅ webm works in most browsers (instead of mp4)
            });
            let videoURL = URL.createObjectURL(blob);
            let a = document.createElement("a");
            a.href = videoURL;
            a.download = "stream.webm";
            a.click();
        });

        // Record button toggle
        recordBtnCont.addEventListener("click", () => {
            if (!recorder) return;

            recordFlag = !recordFlag;
            if (recordFlag) { // start
                recorder.start();
                recordBtn.classList.add("scale-record");
                startTimer();
            } else { // stop
                recorder.stop();
                recordBtn.classList.remove("scale-record");
                stopTimer();
            }
        });
    })
    .catch((err) => {
        console.error("Error accessing camera/mic:", err);
    });

// 📸 Capture Image
captureBtnCont.addEventListener("click", () => {
    // Add animation
    captureBtnCont.classList.add("scale-capture");

    // Create canvas
    let canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    let tool = canvas.getContext("2d");

    // Draw current video frame
    tool.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Apply filter overlay
    tool.fillStyle = transparentColor;
    tool.fillRect(0, 0, canvas.width, canvas.height);

    // Now convert to image
    let imageURL = canvas.toDataURL("image/jpeg");

    // Auto-download image
    let a = document.createElement("a");
    a.href = imageURL;
    a.download = "Image.jpeg";
    a.click();

    // Remove animation after 500ms
    setTimeout(() => {
        captureBtnCont.classList.remove("scale-capture");
    }, 500);
});

// 🎨 Filtering logic
let filter = document.querySelector(".filter-layer");
let allFilter = document.querySelectorAll(".filter");

allFilter.forEach((filterElem) => {
    filterElem.addEventListener("click", () => {
        // Get filter style
        transparentColor = getComputedStyle(filterElem).getPropertyValue("background-color");
        filter.style.backgroundColor = transparentColor;
    });
});

// ⏱️ Timer Logic
let timerID;
let counter = 0; // total seconds
let timer = document.querySelector(".timer");

function startTimer() {
    timer.style.display = "block";
    counter = 0;

    function displayTimer() {
        let totalSeconds = counter;
        let hours = Math.floor(totalSeconds / 3600);
        totalSeconds %= 3600;
        let minutes = Math.floor(totalSeconds / 60);
        let seconds = totalSeconds % 60;

        hours = (hours < 10) ? `0${hours}` : hours;
        minutes = (minutes < 10) ? `0${minutes}` : minutes;
        seconds = (seconds < 10) ? `0${seconds}` : seconds;

        timer.innerText = `${hours}:${minutes}:${seconds}`;
        counter++;
    }
    timerID = setInterval(displayTimer, 1000);
}

function stopTimer() {
    clearInterval(timerID);
    timer.innerText = "00:00:00";
    timer.style.display = "none";
}