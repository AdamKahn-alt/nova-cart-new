//JAVASCRIPT CODE FOR COPYRIGHT YEAR AND SCROLL TO TOP BUTTON

console.log("Footer and scroll scripts connected!");

// ===== 1️ Auto Update Year =====
const yearSpan = document.getElementById("copy-year");
const currentYear = new Date().getFullYear();
yearSpan.textContent = currentYear;

// ===== 2️⃣ Scroll to Top Button =====
const scrollBtn = document.getElementById("scrollTopBtn");

// Show button when user scrolls down 100px from top
window.addEventListener("scroll", () => {
  if (
    document.body.scrollTop > 200 ||
    document.documentElement.scrollTop > 200
  ) {
    scrollBtn.style.display = "block";
  } else {
    scrollBtn.style.display = "none";
  }
});

// Smooth scroll to top when button clicked
scrollBtn.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
});

//HAMBURGER & NAVMENU FUNCTIONALITY

const menu = document.querySelector(".nav-menu");
const closeBtn = document.querySelector(".close-btn");
const hamburger = document.querySelector(".hamburger");

hamburger.addEventListener("click", () => {
  menu.classList.remove("closing");
  //remove exit state
  menu.classList.add("open");
  //add entry state
});

closeBtn.addEventListener("click", () => {
  menu.classList.remove("open");
  menu.classList.add("closing");
});

menu.addEventListener("animationend", () => {
  if (menu.classList.contains("closing")) {
    menu.classList.remove("closing");
  }
});

// CODE TO FILL USER NAME IN HEADER AFTER LOGIN
const user = JSON.parse(localStorage.getItem("user"));
const userNameContainer = document.getElementById("welcome-user");
const signinLink = document.getElementById("sign-in-link");

if (user && user.name) {
  userNameContainer.textContent = `Hi, ${user.name}`;
  signinLink.style.display = "none";
}
