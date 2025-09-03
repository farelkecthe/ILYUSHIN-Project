const GITHUB_URL = "https://raw.githubusercontent.com/farelkecthe/repos/main/users.json";

const loginPage = document.getElementById("loginPage");
const dashboardPage = document.getElementById("dashboardPage");
const sidebar = document.getElementById("sidebar");
const rankInfo = document.getElementById("rankInfo");
const overlay = document.getElementById("overlay");
const errorMsg = document.getElementById("errorMsg");
const loginBtn = document.getElementById("loginBtn");

// Popup error
function showError(msg) {
  overlay.style.display = "flex";
  errorMsg.innerText = msg;
}
function closeError() {
  overlay.style.display = "none";
}

// Load sidebar berdasarkan rank
function loadSidebar(rank) {
  let html = `<h4>Menu Utama</h4>
              <button onclick="alert('Dashboard dibuka')">Dashboard</button>`;

  if (rank === "owner") {
    html += `
      <h4>Khusus Owner</h4>
      <button>Buat Akun Admin</button>
      <button>Buat Akun Resseller</button>
      <button>Buat Akun User</button>
      <button>Lihat Database</button>
      <button>Lihat Activity</button>
    `;
  } else if (rank === "admin") {
    html += `
      <h4>Khusus Admin</h4>
      <button>Buat Akun Resseller</button>
      <button>Buat Akun User</button>
      <button>Lihat Activity</button>
    `;
  } else if (rank === "resseller") {
    html += `
      <h4>Khusus Resseller</h4>
      <button>Buat Akun User</button>
    `;
  } else {
    html += `
      <h4>Akun Biasa</h4>
      <button>Lihat Status Rank</button>
    `;
  }

  html += `<button onclick="logout()">Logout</button>`;
  sidebar.innerHTML = html;
}

// Cek status login saat reload
window.onload = async () => {
  const user = JSON.parse(localStorage.getItem("user"));
  try {
    const res = await fetch(GITHUB_URL, { cache: "no-store" });
    const data = await res.json();

    if (data.server !== "on") {
      showError("Server sedang offline. Coba lagi nanti!");
      loginBtn.disabled = true;
      return;
    }

    if (user) {
      loginPage.style.display = "none";
      dashboardPage.style.display = "flex";
      rankInfo.innerText = `Rank Anda: ${user.rank}`;
      loadSidebar(user.rank);
    }
  } catch {
    showError("Gagal memuat data dari server!");
  }
};

// Fungsi login
async function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!username || !password) {
    showError("Username dan Password wajib diisi!");
    return;
  }

  loginBtn.classList.add("loading");

  try {
    const res = await fetch(GITHUB_URL, { cache: "no-store" });
    const data = await res.json();

    if (data.server !== "on") {
      loginBtn.classList.remove("loading");
      showError("Server sedang offline!");
      return;
    }

    const user = data.users.find(
      u => u.username === username && u.password === password
    );

    if (!user) {
      loginBtn.classList.remove("loading");
      showError("Username atau Password salah!");
      return;
    }

    // Simpan session user
    localStorage.setItem("user", JSON.stringify(user));

    // Tampilkan dashboard & sidebar sesuai rank
    loginBtn.classList.remove("loading");
    loginPage.style.display = "none";
    dashboardPage.style.display = "flex";
    rankInfo.innerText = `Rank Anda: ${user.rank}`;
    loadSidebar(user.rank);

  } catch {
    loginBtn.classList.remove("loading");
    showError("Gagal terhubung ke server!");
  }
}

// Logout
function logout() {
  localStorage.removeItem("user");
  location.reload();
}
