document.getElementById("toggle").addEventListener("click", function () {
  const pw = document.getElementById("password");
  const t = this;
  if (pw.type === "password") {
    pw.type = "text";
    t.textContent = "Hide";
  } else {
    pw.type = "password";
    t.textContent = "Show";
  }
});

const loginform = document.getElementById("loginForm");
const signinBtn = document.querySelector(".signin-btn");

loginform.addEventListener("submit", function (e) {
  e.preventDefault(); /* handle login */

  const userName = document.getElementById("name").value.trim();
  const userEmail = document.getElementById("email").value.trim();
  const userPassword = document.getElementById("password").value.trim();

  console.log({ userName, userEmail, userPassword });

  if (!userName || !userEmail || !userPassword) {
    alert("Please fill in all fields");
    return;
  }

  const user = {
    name: userName,
    email: userEmail,
    password: userPassword,
  };

  localStorage.setItem("user", JSON.stringify(user));
  signinBtn.textContent = "SIGNING YOU IN...";
  window.location.href = "index.html"; /* redirect to home page */
});
