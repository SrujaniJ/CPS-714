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

    
    const profileDisplay = document.getElementById("profileDisplay");
    const editProfileForm = document.getElementById("editProfileForm");
    const editProfileBtn = document.getElementById("editProfileBtn");
    const cancelEditBtn = document.getElementById("cancelEditBtn");

    editProfileBtn.addEventListener("click", function () {
      document.getElementById("editFullname").value = (user && user.fullname) ? user.fullname : "";
      document.getElementById("editAddress").value = (user && user.address) ? user.address : "";
      document.getElementById("editPhone").value = (user && user.phone) ? user.phone : "";

      profileDisplay.hidden = true;
      editProfileForm.hidden = false;
    });

    cancelEditBtn.addEventListener("click", function () {
      editProfileForm.hidden = true;
      profileDisplay.hidden = false;
    });
  }
}