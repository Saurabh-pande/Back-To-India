// Typing animation
const words = [
  "India",
  "Bharat",
  "Hindustan",
  "Aryawart",
  "Sindhu",
  "Jambudweep",
  "Bharatkhand"
];

let wordIndex = 0;
let charIndex = 0;
const typedText = document.getElementById("typedText");
const typingSpeed = 120;
const erasingSpeed = 80;
const delayBetweenWords = 1200;

function type() {
  if (charIndex < words[wordIndex].length) {
    typedText.textContent += words[wordIndex].charAt(charIndex);
    charIndex++;
    setTimeout(type, typingSpeed);
  } else {
    setTimeout(erase, delayBetweenWords);
  }
}

function erase() {
  if (charIndex > 0) {
    typedText.textContent = words[wordIndex].substring(0, charIndex - 1);
    charIndex--;
    setTimeout(erase, erasingSpeed);
  } else {
    wordIndex = (wordIndex + 1) % words.length;
    setTimeout(type, 500);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (words.length) setTimeout(type, 500);
});

// Feedback modal
const modal = document.getElementById("feedbackModal");
const btn = document.getElementById("feedbackBtn");
const span = document.querySelector(".close-feedback");

if (btn && modal && span) {
  btn.onclick = () => modal.style.display = "block";
  span.onclick = () => modal.style.display = "none";
  window.onclick = (e) => {
    if (e.target === modal) modal.style.display = "none";
  };
}

// Swiper initialization
const swiper = new Swiper(".mySwiper", {
  slidesPerView: 3,
  spaceBetween: 20,
  loop: true,
  navigation: {
    nextEl: ".swiper-button-next",
    prevEl: ".swiper-button-prev",
  },
  breakpoints: {
    0: { slidesPerView: 1 },
    576: { slidesPerView: 2 },
    768: { slidesPerView: 3 },
    992: { slidesPerView: 4 }
  }
});

// Hamburger menu toggle
const hamburger = document.getElementById('hamburger');
const navbarLinks = document.getElementById('navbarLinks');

if (hamburger && navbarLinks) {
  hamburger.addEventListener('click', () => {
    navbarLinks.classList.toggle('active');
  });
}
