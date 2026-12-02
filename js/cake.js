
/* =========================================================
   CAKE.JS
   Birthday Cake Page
========================================================= */


/* =========================================================
   ELEMENTS
========================================================= */

const cake = document.getElementById("cake");
const msg = document.getElementById("msg");
const micBtn = document.getElementById("micBtn");

const pyro = document.getElementById("pyro");
const starsLayer = document.getElementById("starsLayer");

const step1 = document.getElementById("step1");
const step2 = document.getElementById("step2");
const step3 = document.getElementById("step3");

const titleText = document.getElementById("titleText");


/* =========================================================
   STAR IMAGE PATH
========================================================= */

/*
   If star1.png - star4.png are in the same folder as index.html,
   use:

   star1.png
   star2.png
   star3.png
   star4.png

   If they are inside an images folder, change to:

   const STAR_PATH = "./images/";
*/

const STAR_PATH = "./";


/* =========================================================
   VARIABLES
========================================================= */

let flames = [];

let candleCount = 0;

let hasBlown = false;

let detecting = false;


/* =========================================================
   CANDLE COLORS
========================================================= */

const candleColors = [

  "candle-blue",

  "candle-yellow",

  "candle-pink",

  "candle-purple",

  "candle-green"

];


/* =========================================================
   INITIAL STATE
========================================================= */

if (micBtn) {
  micBtn.style.display = "none";
}

if (step2) {
  step2.style.display = "none";
}

if (step3) {
  step3.style.display = "none";
}


/* =========================================================
   CLICK CAKE → CREATE CANDLE
========================================================= */

if (cake) {

  cake.addEventListener("click", function(event) {

    /* If the candles have already been blown out, do not add more */
    if (hasBlown) {
      return;
    }


    /* =====================================================
       CAKE POSITION
    ===================================================== */

    const rect = cake.getBoundingClientRect();


    /* =====================================================
       CLICK POSITION
    ===================================================== */

    const x = event.clientX - rect.left;

    const y = event.clientY - rect.top;


    /*
       Allow clicking only on the top area of the cake
    */

    if (y < 15 || y > 80) {
      return;
    }


    /* =====================================================
       CREATE CANDLE
    ===================================================== */

    const candle = document.createElement("div");


    candle.className =
      "candle " +
      candleColors[
        candleCount %
        candleColors.length
      ];


    /*
       Candle position
    */

    candle.style.left = x + "px";

    candle.style.top = y + "px";


    candleCount++;


    /* =====================================================
       CREATE FLAME
    ===================================================== */

    const flame = document.createElement("div");

    flame.className = "flame";


    candle.appendChild(flame);


    /* Add candle to cake */
    cake.appendChild(candle);


    /* Store flame for blowing out */
    flames.push(flame);


    /* =====================================================
       SHOW STEP 2
    ===================================================== */

    if (step1) {
      step1.style.display = "none";
    }

    if (step2) {
      step2.style.display = "flex";
    }


    if (msg) {
      msg.textContent =
        "Candles are ready! Allow microphone access to blow them out.";
    }


    if (micBtn) {
      micBtn.style.display = "inline-flex";
    }

  });

}


/* =========================================================
   MICROPHONE BUTTON
========================================================= */

if (micBtn) {

  micBtn.addEventListener(
    "click",
    startMicrophone
  );

}


/* =========================================================
   START MICROPHONE
========================================================= */

async function startMicrophone() {

  /*
     Prevent multiple clicks
  */

  if (detecting || hasBlown) {
    return;
  }


  detecting = true;


  if (micBtn) {
    micBtn.style.display = "none";
  }


  if (msg) {
    msg.textContent =
      "Opening microphone...";
  }


  try {


    /* =====================================================
       CHECK MICROPHONE API
    ===================================================== */

    if (
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {

      throw new Error(
        "Microphone API not supported"
      );

    }


    /* =====================================================
       REQUEST MICROPHONE
    ===================================================== */

    const stream =
      await navigator.mediaDevices.getUserMedia({
        audio: true
      });


    /* =====================================================
       AUDIO CONTEXT
    ===================================================== */

    const AudioContext =
      window.AudioContext ||
      window.webkitAudioContext;


    const audioContext =
      new AudioContext();


    await audioContext.resume();


    /* =====================================================
       AUDIO SOURCE
    ===================================================== */

    const source =
      audioContext.createMediaStreamSource(
        stream
      );


    /* =====================================================
       ANALYSER
    ===================================================== */

    const analyser =
      audioContext.createAnalyser();


    analyser.fftSize = 512;

    analyser.smoothingTimeConstant = 0.15;


    source.connect(analyser);


    const data =
      new Uint8Array(
        analyser.frequencyBinCount
      );


    /* =====================================================
       WAIT BEFORE DETECTING
    ===================================================== */

    setTimeout(function() {

      if (hasBlown) {
        return;
      }


      if (msg) {
        msg.textContent =
          "Blow out the candles!";
      }


      detectBlow(
        analyser,
        data,
        stream,
        audioContext
      );


    }, 1000);


  } catch (error) {


    /* =====================================================
       MICROPHONE ERROR
    ===================================================== */

    console.error(
      "Microphone error:",
      error
    );


    detecting = false;


    if (micBtn) {
      micBtn.style.display =
        "inline-flex";
    }


    if (msg) {
      msg.textContent =
        "Unable to access the microphone. Please allow microphone access.";
    }

  }

}


/* =========================================================
   DETECT BLOW
========================================================= */

function detectBlow(
  analyser,
  data,
  stream,
  audioContext
) {

  if (hasBlown) {
    return;
  }


  /* Read audio */
  analyser.getByteFrequencyData(data);


  let total = 0;


  /* Calculate total volume */

  for (
    let i = 0;
    i < data.length;
    i++
  ) {

    total += data[i];

  }


  /* Calculate average volume */

  const volume =
    total / data.length;


  /*
     Blow detection threshold
  */

  const BLOW_THRESHOLD = 45;


  /* =====================================================
     BLOW DETECTED
  ===================================================== */

  if (volume > BLOW_THRESHOLD) {

    finishBlow(
      stream,
      audioContext
    );

    return;

  }


  /* Continue checking */

  requestAnimationFrame(function() {

    detectBlow(
      analyser,
      data,
      stream,
      audioContext
    );

  });

}


/* =========================================================
   FINISH BLOW
========================================================= */

function finishBlow(
  stream,
  audioContext
) {

  if (hasBlown) {
    return;
  }


  hasBlown = true;

  detecting = false;


  /* =====================================================
     EXTINGUISH ALL FLAMES
  ===================================================== */

  flames.forEach(function(flame) {

    flame.style.opacity = "0";

    flame.style.animation = "none";

  });


  /* =====================================================
     REMOVE TITLE
  ===================================================== */

  if (titleText) {
    titleText.textContent = "";
  }


  /* =====================================================
     CHANGE STEP
  ===================================================== */

  if (step2) {
    step2.style.display = "none";
  }

  if (step3) {
    step3.style.display = "flex";
  }


  /* =====================================================
     FIREWORK ON CAKE
  ===================================================== */

  if (pyro) {
    pyro.style.display = "block";
  }


  /* =====================================================
     SPAWN FALLING STARS
  ===================================================== */

  spawnStars();


  /* =====================================================
     STOP MICROPHONE
  ===================================================== */

  if (stream) {

    stream
      .getTracks()
      .forEach(function(track) {

        track.stop();

      });

  }


  /* =====================================================
     CLOSE AUDIO
  ===================================================== */

  if (
    audioContext &&
    audioContext.state !== "closed"
  ) {

    audioContext.close();

  }

}


/* =========================================================
   SPAWN STARS
========================================================= */

function spawnStars() {


  /* =====================================================
     CHECK STARS LAYER
  ===================================================== */

  if (!starsLayer) {

    console.error(
      "Element #starsLayer not found."
    );

    return;

  }


  /* =====================================================
     NUMBER OF STARS
  ===================================================== */

  const STAR_COUNT = 100;


  /* =====================================================
     SCREEN WIDTH
  ===================================================== */

  const vw = window.innerWidth;


  /*
     Clear previous stars
     Prevent duplicate stars if the function runs again
  */

  starsLayer.innerHTML = "";


  /* =====================================================
     CREATE STARS
  ===================================================== */

  for (
    let i = 0;
    i < STAR_COUNT;
    i++
  ) {


    /* ===================================================
       CREATE IMAGE
    =================================================== */

    const img =
      document.createElement("img");


    /*
       Alternate between:

       star1.png
       star2.png
       star3.png
       star4.png
    */

    const starNum =
      (i % 4) + 1;


    /*
       Create image path:

       ./star1.png
       ./star2.png
       ./star3.png
       ./star4.png
    */

    const starSrc =
      STAR_PATH +
      `star${starNum}.png`;


    img.src = starSrc;


    img.className =
      "star-piece";


    /* ===================================================
       DEBUG
    =================================================== */

    console.log(
      "Loading star:",
      starSrc
    );


    /*
       If the image cannot be loaded,
       an error will appear in the Console.
    */

    img.onerror = function() {

      console.error(
        "File not found:",
        starSrc
      );

    };


    img.onload = function() {

      console.log(
        "Loaded successfully:",
        starSrc
      );

    };


    /* ===================================================
       RANDOM SIZE
    =================================================== */

    const size =
      18 +
      Math.random() * 25;


    img.style.width =
      size + "px";


    img.style.height =
      "auto";


    /* ===================================================
       RANDOM START POSITION
    =================================================== */

    img.style.left =
      Math.random() * vw + "px";


    /*
       Start above the screen
    */

    img.style.top =
      "-80px";


    /* ===================================================
       RANDOM DRIFT
    =================================================== */

    img.style.setProperty(
      "--drift1",
      (
        Math.random() * 240 -
        120
      ) + "px"
    );


    img.style.setProperty(
      "--drift2",
      (
        Math.random() * 360 -
        180
      ) + "px"
    );


    img.style.setProperty(
      "--drift3",
      (
        Math.random() * 480 -
        240
      ) + "px"
    );


    img.style.setProperty(
      "--drift4",
      (
        Math.random() * 600 -
        300
      ) + "px"
    );


    /* ===================================================
       RANDOM ANIMATION SPEED
    =================================================== */

    const duration =
      5 +
      Math.random() * 7;


    /* ===================================================
       RANDOM DELAY
    =================================================== */

    const delay =
      Math.random() * 3;


    img.style.animationDuration =
      duration + "s";


    img.style.animationDelay =
      delay + "s";


    /*
       Force animation
    */

    img.style.animationName =
      "starFall";


    img.style.animationTimingFunction =
      "linear";


    img.style.animationFillMode =
      "forwards";


    /* ===================================================
       ADD TO PAGE
    =================================================== */

    starsLayer.appendChild(img);


    /* ===================================================
       REMOVE AFTER ANIMATION
    =================================================== */

    setTimeout(function() {

      img.remove();

    }, (
      duration +
      delay
    ) * 1000 + 1000);


  }

}


/* =========================================================
   OPTIONAL
   Nothing else is needed if the screen size changes
========================================================= */
