const modalBackdrop = document.getElementById("modalBackdrop");
const closeBtn = document.getElementById("closeModalBtn");
const openLetter = document.getElementById("openLetter");
const readBtn = document.getElementById("readBtn");
const letterText = document.getElementById("letterText");

// ✅ ข้อความจดหมาย
const MESSAGE = `
Happy Birthday, my booo! 🤍🎂

And here comes the special day of the most special person in my life✨. You bring so much happiness, love, and meaning into my world, and I feel incredibly lucky to be the chosen one🍀.

Thank you for all the love, care, patience, support, and effort you have put into us and our journey. I see how hard you try, even in the little things, and I hope you know how much appreciated & obliged I felt. I appreciate every little effort, every sacrifice, and every moment you've made me feel loved. I am beyond grateful for you🌹.

I hope this new chapter brings you good health, success, and all the wealth your heart desires and I hope this year gives you just as much love and happiness as you have brought into my life. 🌈

On your special day, I want you to remember one thing: you will never have to face life alone. Wherever life takes you, whatever time it may be, and whatever challenges come our way, I will always be here, cheering you on, believing in you, and choosing you through every high and low. Through thick and thin, I hope you will always find a home in me❣️.

Happy Birthday, honey🍯. May all your dreams come true, I hope I get to celebrate countless more birthdays by your side and make many more beautiful memories together🎊.

I love you to the moon and never back. ❤️💫
`;

// 🔓 เปิด modal
function openModal(){
  letterText.textContent = MESSAGE.trim();
  modalBackdrop.style.display = "flex";
}

// ❌ ปิด modal
function closeModal(){
  modalBackdrop.style.display = "none";
}

// ===== EVENTS =====
if(openLetter){
  openLetter.addEventListener("click", openModal);
}

if(readBtn){
  readBtn.addEventListener("click", openModal);
}

if(closeBtn){
  closeBtn.addEventListener("click", closeModal);
}

// กดพื้นหลังเพื่อปิด
modalBackdrop.addEventListener("click", (e)=>{
  if(e.target === modalBackdrop){
    closeModal();
  }
});
