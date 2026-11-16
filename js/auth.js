const STORAGE_KEY = "quickbiteUsers";

function getStoredUsers() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

function saveUser(user) {
  const users = getStoredUsers();
  users.push(user);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

// "admin" is the restaurant staff account (S4-04). Sign-ups are always customers.
const testAccounts = [
  { username: "testuser", password: "Test123!" },
  { username: "admin", password: "Admin123!", role: "staff" }
];

// True when the logged-in user is restaurant staff. Staff pages call this to
// keep customers out; login uses it to send staff to the staff dashboard.
function isStaffUser(username) {
  return testAccounts.some((account) => account.username === username && account.role === "staff");
}

// Where a user lands after logging in, based on their role.
function homePageFor(username) {
  return isStaffUser(username) ? "staff-orders.html" : "home.html";
}

const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

if (loginForm && localStorage.getItem("currentUser")) {
  window.location.href = homePageFor(localStorage.getItem("currentUser"));
}

if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const allAccounts = testAccounts.concat(getStoredUsers());
    const match = allAccounts.find(
      (account) => account.username === username && account.password === password
    );

    if (match) {
      loginError.classList.remove("visible");
      loginError.textContent = "";
      localStorage.setItem("currentUser", username);
      window.location.href = homePageFor(username);
    } else {
      loginError.textContent = "Invalid username or password.";
      loginError.classList.add("visible");
    }
  });
}

const signupForm = document.getElementById("signupForm");
const signupError = document.getElementById("signupError");

if (signupForm) {
  signupForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const fullname = document.getElementById("fullname").value.trim();
    const email = document.getElementById("email").value.trim();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
      signupError.textContent = "Passwords do not match.";
      signupError.classList.add("visible");
      return;
    }
    const allAccounts = testAccounts.concat(getStoredUsers());
    const taken = allAccounts.some((account) => account.username === username);
    if (taken) {
      signupError.textContent = "Username is already taken.";
      signupError.classList.add("visible");
      return;
    }

    saveUser({ fullname: fullname, email: email, username: username, password: password });

    signupError.classList.remove("visible");
    signupError.textContent = "";
    alert("Account created for " + fullname + "! You can now log in.");
  });
}

const welcomeUsername = document.getElementById("welcomeUsername");
const logoutBtn = document.getElementById("logoutBtn");

if (welcomeUsername) {
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) {
    window.location.href = "login.html";
  } else {
    welcomeUsername.textContent = currentUser;
  }
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", function () {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
  });
}