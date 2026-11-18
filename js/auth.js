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

    // S4-12: Strict signup validation
    let validationError = "";

    if (fullname.length < 2) {
      validationError = "Full name must be at least 2 characters.";
    } else if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      validationError = "Enter a valid email address.";
    } else if (username.length < 3) {
      validationError = "Username must be at least 3 characters.";
    } else if (password.length < 8) {
      validationError = "Password must be at least 8 characters.";
    } else if (!/[A-Z]/.test(password) ||
               !/[a-z]/.test(password) ||
               !/[0-9]/.test(password) ||
               !/[^A-Za-z0-9]/.test(password)) {
      validationError = "Password must include uppercase, lowercase, number, and symbol.";
    }

    // Clear previous inline errors
    const errorFields = [
      "fullname", "email", "username",
      "password", "confirmPassword"
    ];

    errorFields.forEach(function (id) {
      document.getElementById(id + "-error").textContent = "";
      document.getElementById(id).removeAttribute("aria-invalid");
    });

    if (validationError) {
      let fieldId = "";

      if (fullname.length < 2) {
        fieldId = "fullname";
      } else if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
        fieldId = "email";
      } else if (username.length < 3) {
        fieldId = "username";
      } else {
        fieldId = "password";
      }

      document.getElementById(fieldId + "-error").textContent = validationError;
      document.getElementById(fieldId).setAttribute("aria-invalid", "true");

      signupError.textContent = "";
      signupError.classList.remove("visible");
      return;
    }

    if (password !== confirmPassword) {
      document.getElementById("confirmPassword-error").textContent =
        "Passwords do not match.";
      document.getElementById("confirmPassword").setAttribute("aria-invalid", "true");
      signupError.textContent = "";
      signupError.classList.remove("visible");
      return;
    }
    const allAccounts = testAccounts.concat(getStoredUsers());
    const taken = allAccounts.some((account) => account.username === username);
    if (taken) {
      document.getElementById("username-error").textContent =
        "Username is already taken.";
      document.getElementById("username").setAttribute("aria-invalid", "true");
      signupError.textContent = "";
      signupError.classList.remove("visible");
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