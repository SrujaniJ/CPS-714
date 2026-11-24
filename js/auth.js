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

// ----- Sign-up validation (S4-12) -----

const SIGNUP_FIELDS = ["fullname", "email", "username", "password", "confirmPassword"];

// Checks sign-up values and returns { fieldId: message } for every problem
// (empty object when everything is fine). Usernames are compared ignoring
// case, so "Admin" can't be registered next to "admin".
function validateSignup(values, existingAccounts) {
  const errors = {};

  if (values.fullname === "") {
    errors.fullname = "Enter your full name.";
  } else if (values.fullname.length < 2) {
    errors.fullname = "Name must be at least 2 characters.";
  }

  if (values.email === "") {
    errors.email = "Enter your email.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "Enter a valid email, like name@example.com.";
  }

  if (values.username === "") {
    errors.username = "Choose a username.";
  } else if (values.username.length < 3 || values.username.length > 20) {
    errors.username = "Username must be 3 to 20 characters.";
  } else if (!/^[A-Za-z0-9._-]+$/.test(values.username)) {
    errors.username = "Use only letters, numbers, dots, dashes and underscores.";
  } else if (existingAccounts.some((account) =>
      account.username.toLowerCase() === values.username.toLowerCase())) {
    errors.username = "Username is already taken.";
  }

  if (values.password === "") {
    errors.password = "Create a password.";
  } else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (!/[0-9]/.test(values.password)) {
    errors.password = "Password must include at least one number.";
  }

  if (values.confirmPassword === "") {
    errors.confirmPassword = "Re-enter your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

function showSignupErrors(errors) {
  SIGNUP_FIELDS.forEach(function (id) {
    const input = document.getElementById(id);
    document.getElementById(id + "-error").textContent = errors[id] || "";
    if (errors[id]) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  });
}

if (signupForm) {
  // Clear a field's error as soon as the user changes it.
  SIGNUP_FIELDS.forEach(function (id) {
    document.getElementById(id).addEventListener("input", function () {
      document.getElementById(id + "-error").textContent = "";
      document.getElementById(id).removeAttribute("aria-invalid");
    });
  });

  signupForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const values = {
      fullname: document.getElementById("fullname").value.trim(),
      email: document.getElementById("email").value.trim(),
      username: document.getElementById("username").value.trim(),
      password: document.getElementById("password").value,
      confirmPassword: document.getElementById("confirmPassword").value
    };

    const errors = validateSignup(values, testAccounts.concat(getStoredUsers()));
    showSignupErrors(errors);
    signupError.classList.remove("visible");
    signupError.textContent = "";

    const firstProblem = SIGNUP_FIELDS.find((id) => errors[id]);
    if (firstProblem) {
      document.getElementById(firstProblem).focus();
      return;
    }

    saveUser({ fullname: values.fullname, email: values.email, username: values.username, password: values.password });

    signupForm.reset();
    alert("Account created for " + values.fullname + "! You can now log in.");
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