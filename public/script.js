const baseURL = "http://localhost:5000";

// Sign Up
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;

    try {
      const response = await fetch(`${baseURL}/api/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();
      alert(data.message);

      if (response.ok) {
        window.location.href = "index.html";
      }
    } catch (error) {
      alert("Signup failed");
    }
  });
}

// Login
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
      const response = await fetch(`${baseURL}/api/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      alert(data.message);

      if (response.ok) {
        localStorage.setItem("loggedInUser", JSON.stringify(data.user));
        window.location.href = "dashboard.html";
      }
    } catch (error) {
      alert("Login failed");
    }
  });
}

// Dashboard detail form
const detailForm = document.getElementById("detailForm");
if (detailForm) {
  loadDetails();

  detailForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

    if (!loggedInUser) {
      alert("Please login first");
      window.location.href = "index.html";
      return;
    }

    const title = document.getElementById("detailTitle").value;
    const username = document.getElementById("detailUsername").value;
    const password = document.getElementById("detailPassword").value;
    const note = document.getElementById("detailNote").value;

    try {
      const response = await fetch(`${baseURL}/api/details`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          userEmail: loggedInUser.email,
          title,
          username,
          password,
          note
        })
      });

      const data = await response.json();
      alert(data.message);

      if (response.ok) {
        detailForm.reset();
        loadDetails();
      }
    } catch (error) {
      alert("Error saving detail");
    }
  });
}

async function loadDetails() {
  const detailsList = document.getElementById("detailsList");
  if (!detailsList) return;

  const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
  if (!loggedInUser) return;

  try {
    const response = await fetch(`${baseURL}/api/details/${loggedInUser.email}`);
    const details = await response.json();

    detailsList.innerHTML = "";

    details.forEach((item) => {
      const div = document.createElement("div");
      div.classList.add("detail-card");
      div.innerHTML = `
        <h3>${item.title}</h3>
        <p><strong>Username:</strong> ${item.username}</p>
        <p><strong>Password:</strong> ${item.password}</p>
        <p><strong>Note:</strong> ${item.note || ""}</p>
        <button onclick="deleteDetail(${item.id})">Delete</button>
      `;
      detailsList.appendChild(div);
    });
  } catch (error) {
    alert("Error loading details");
  }
}

async function deleteDetail(id) {
  try {
    const response = await fetch(`${baseURL}/api/details/${id}`, {
      method: "DELETE"
    });

    const data = await response.json();
    alert(data.message);
    loadDetails();
  } catch (error) {
    alert("Error deleting detail");
  }
}

function logout() {
  localStorage.removeItem("loggedInUser");
  window.location.href = "index.html";
}