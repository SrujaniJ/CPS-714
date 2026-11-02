const profileName = document.getElementById("profileName");

if (profileName) {
  const currentUser = localStorage.getItem("currentUser");

  if (!currentUser) {
    window.location.href = "login.html";
  } else {
    const allAccounts = testAccounts.concat(getStoredUsers());
    const user = allAccounts.find((account) => account.username === currentUser);

    profileName.textContent = (user && user.fullname) ? user.fullname : "Not set";
    document.getElementById("profileEmail").textContent = (user && user.email) ? user.email : "Not set";
    document.getElementById("profileAddress").textContent = (user && user.address) ? user.address : "Not set";
    document.getElementById("profilePhone").textContent = (user && user.phone) ? user.phone : "Not set";
  }
}