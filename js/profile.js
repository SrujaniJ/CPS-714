const profileName = document.getElementById("profileName");

if (profileName) {
  const currentUser = localStorage.getItem("currentUser");

  if (!currentUser) {
    window.location.href = "login.html";
  } else {
    const allAccounts = getStoredUsers().concat(testAccounts);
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
    
    editProfileForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const editProfileError = document.getElementById("editProfileError");
      const fullname = document.getElementById("editFullname").value.trim();
      const address = document.getElementById("editAddress").value.trim();
      const phone = document.getElementById("editPhone").value.trim();

      if (fullname === "" || address === "") {
        editProfileError.textContent = "Full name and address are required.";
        editProfileError.classList.add("visible");
        return;
      }

      const phoneDigits = phone.replace(/\D/g, "");
      if (phoneDigits.length < 7 || phoneDigits.length > 15) {
        editProfileError.textContent = "Please enter a valid phone number.";
        editProfileError.classList.add("visible");
        return;
      }

      editProfileError.classList.remove("visible");
      editProfileError.textContent = "";

      const users = getStoredUsers();
      const existing = users.find((account) => account.username === currentUser);

      if (existing) {
        existing.fullname = fullname;
        existing.address = address;
        existing.phone = phone;
      } else {
        const hardcoded = testAccounts.find((account) => account.username === currentUser);
        users.push({
          username: currentUser,
          password: hardcoded ? hardcoded.password : "",
          fullname: fullname,
          address: address,
          phone: phone
        });
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(users));

      profileName.textContent = fullname;
      document.getElementById("profileAddress").textContent = address;
      document.getElementById("profilePhone").textContent = phone;

      editProfileForm.hidden = true;
      profileDisplay.hidden = false;
      showToast("Profile updated.", "success");
    });
  }
}