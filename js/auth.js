const testAccounts = [
  { username: "testuser", password: "Test123!" },
  { username: "admin", password: "Admin123!" }
];

const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const match = testAccounts.find(
      (account) => account.username === username && account.password === password
    );

    if (match) {
      loginError.classList.remove("visible");
      loginError.textContent = "";
      alert("Login successful! Welcome, " + username + ".");
    } else {
      loginError.textContent = "Invalid username or password.";
      loginError.classList.add("visible");
    }
  });
}