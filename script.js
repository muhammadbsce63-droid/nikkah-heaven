// Nikkah Heaven Matrimony Script
const profileForm = document.getElementById('profileForm');
const profilesList = document.getElementById('profilesList');
const profileCount = document.getElementById('profileCount');

// Admin panel elements
const adminPanel = document.getElementById('adminPanel');
const closeAdmin = document.getElementById('closeAdmin');
const adminList = document.getElementById('adminList');
const pendingCount = document.getElementById('pendingCount');
const approvedCount = document.getElementById('approvedCount');
const purgeAllBtn = document.getElementById('purgeAll');

// Admin login modal elements
const adminOverlay = document.getElementById('adminOverlay');
const adminLoginForm = document.getElementById('adminLoginForm');
const adminPassword = document.getElementById('adminPassword');
const adminError = document.getElementById('adminError');
const cancelAdmin = document.getElementById('cancelAdmin');

// Admin Add Profile form elements
const showAddFormBtn = document.getElementById('showAddForm');
const adminAddForm = document.getElementById('adminAddForm');
const adminProfileForm = document.getElementById('adminProfileForm');
const cancelAddBtn = document.getElementById('cancelAdd');

// Active filter state
let adminFilter = 'all';

// Seed initial data if localStorage is empty
const seedProfiles = [
  {
    id: 1,
    name: "Fatima Ali",
    gender: "Female",
    location: "Islamabad, Pakistan",
    education: "M.S. in Software Engineering",
    job: "Senior Software Engineer",
    contactNumber: "+92 331 4567890",
    status: "approved",
    photo: "pakistani_bride.png",
    fatherName: "Ali Muhammad",
    dob: "1997-08-14",
    nid: "37405-1234567-8",
    heightWeight: "5'4\" / 55 kg",
    religion: "Islam",
    sect: "Sunni",
    cast: "Rajput",
    maritalStatus: "Single",
    lookingFor: "Educated, well-settled family proposal",
    fatherProfession: "Retired Govt Officer",
    motherStatus: "Housewife",
    lifestyle: "Moderate / Religious",
    house: "Owner",
    address: "G-11, Islamabad",
    brothers: "2 (1 married)",
    sisters: "1 (married)",
    demands: "Decent family, well-educated groom"
  },
  {
    id: 2,
    name: "Muhammad Usman",
    gender: "Male",
    location: "Rawalpindi, Pakistan",
    education: "MBA in Finance",
    job: "Financial Analyst",
    contactNumber: "+92 300 9876543",
    status: "approved",
    photo: "pakistani_groom.png",
    fatherName: "Tariq Mahmood",
    dob: "1994-04-12",
    nid: "37405-8765432-1",
    heightWeight: "5'10\" / 74 kg",
    religion: "Islam",
    sect: "Sunni",
    cast: "Awan",
    maritalStatus: "Single",
    lookingFor: "Educated, religious girl from decent family",
    fatherProfession: "Business Owner",
    motherStatus: "Housewife",
    lifestyle: "Moderate / Islamic",
    house: "Owner",
    address: "Saddar, Rawalpindi",
    brothers: "1 (single)",
    sisters: "2 (both married)",
    demands: "Religious, family-oriented bride"
  }
];

function getAdminPassword() {
  let pw = localStorage.getItem('nikkahHeavenAdminPassword');
  if (!pw) {
    pw = 'adil2345';
    localStorage.setItem('nikkahHeavenAdminPassword', pw);
  }
  return pw;
}

function loadProfiles() {
  try {
    const saved = localStorage.getItem('nikkahHeavenProfiles');
    // If empty or has old seed data without photos, overwrite with new seed data
    if (!saved || saved === '[]' || saved.includes('"photo":""')) {
      localStorage.setItem('nikkahHeavenProfiles', JSON.stringify(seedProfiles));
      return seedProfiles;
    }
    return JSON.parse(saved);
  } catch (e) {
    return [];
  }
}

function saveProfiles(profiles) {
  localStorage.setItem('nikkahHeavenProfiles', JSON.stringify(profiles));
}

function formatProfile(profile) {
  const photo = profile.photo ? `<div class="profile-photo"><img src="${profile.photo}" alt="${profile.name}"/></div>` : '';
  const details = [
    profile.education ? `<p><strong>Education:</strong> ${profile.education}</p>` : '',
    profile.job ? `<p><strong>Job:</strong> ${profile.job}</p>` : '',
    profile.cast ? `<p><strong>Cast:</strong> ${profile.cast}</p>` : '',
    profile.maritalStatus ? `<p><strong>Marital Status:</strong> ${profile.maritalStatus}</p>` : '',
    profile.lookingFor ? `<p><strong>Looking For:</strong> ${profile.lookingFor}</p>` : ''
  ].filter(Boolean).join('');

  return `
    <div class="profile-card">
      ${photo}
      <div class="profile-top">
        <div>
          <h3>${profile.name}</h3>
          <p class="profile-subtitle">${profile.gender || ''} • ${profile.location || ''}</p>
        </div>
      </div>
      <div class="profile-meta">
        ${details}
      </div>
      <p class="note">Contact details are hidden. Message admin for details.</p>
      <a class="contact-link button" href="https://wa.me/923360520105?text=I%20am%20interested%20in%20the%20profile%20of%20${encodeURIComponent(profile.name)}%20(ID:%20${profile.id})" target="_blank">Message Admin on WhatsApp</a>
    </div>
  `;
}

function renderProfiles() {
  const approved = loadProfiles().filter(p => p.status === 'approved');
  profileCount.textContent = approved.length;
  if (!approved.length) {
    profilesList.innerHTML = '<p style="color: var(--muted); text-align: center; width: 100%; padding: 2rem;">No approved profiles available yet.</p>';
    return;
  }
  profilesList.innerHTML = approved.map(formatProfile).join('');
}

function renderAdmin() {
  const profiles = loadProfiles();
  const pending = profiles.filter(p => p.status !== 'approved');
  const approved = profiles.filter(p => p.status === 'approved');
  pendingCount.textContent = pending.length;
  approvedCount.textContent = approved.length;

  const filtered = profiles.filter(p => {
    if (adminFilter === 'pending') return p.status !== 'approved';
    if (adminFilter === 'approved') return p.status === 'approved';
    return true;
  });

  // Render filters active class
  document.querySelectorAll('.admin-filters button[data-filter]').forEach(btn => {
    if (btn.getAttribute('data-filter') === adminFilter) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  if (!filtered.length) {
    adminList.innerHTML = `<p style="color: var(--muted); padding: 1.5rem; text-align: center;">No profiles match this filter.</p>`;
    return;
  }

  adminList.innerHTML = filtered.map(p => {
    const contact = p.contactNumber || 'Not provided';
    const approveBtn = p.status === 'approved' ? '' : `<button class="button" onclick="approveProfile(${p.id})">Approve</button>`;
    const statusClass = p.status === 'approved' ? 'approved' : 'pending';
    return `
      <div class="profile-card admin-card">
        <div>
          <h3>${p.name}</h3>
          <p class="profile-subtitle">${p.gender || ''} • ${p.location || ''}</p>
          <p><strong>Contact:</strong> ${contact}</p>
          <p style="margin: 0.5rem 0 0; font-size:0.9rem;">Status: <span class="status-badge ${statusClass}">${p.status}</span></p>
        </div>
        <div class="admin-actions">
          ${approveBtn}
          <button class="button" style="background: var(--gold); color: #050505;" onclick="matchmakeProfile(${p.id})">🔍 Match</button>
          <button class="button secondary" onclick="deleteProfile(${p.id})">Delete</button>
        </div>
      </div>
    `;
  }).join('');
}

window.approveProfile = function(id) {
  const profiles = loadProfiles().map(p => p.id === id ? { ...p, status: 'approved' } : p);
  saveProfiles(profiles);
  renderProfiles();
  renderAdmin();
};

window.deleteProfile = function(id) {
  if (confirm('Delete this profile permanently?')) {
    const profiles = loadProfiles().filter(p => p.id !== id);
    saveProfiles(profiles);
    renderProfiles();
    renderAdmin();
  }
};

// Handle Admin Filters click
document.querySelectorAll('.admin-filters button[data-filter]').forEach(btn => {
  btn.addEventListener('click', (e) => {
    adminFilter = e.currentTarget.getAttribute('data-filter');
    renderAdmin();
  });
});

// Admin modal open triggers
document.querySelectorAll('.adminTrigger').forEach(btn => {
  btn.addEventListener('click', () => {
    try {
      if (sessionStorage.getItem('nikkahHeavenAdmin') === '1') {
        adminPanel.classList.remove('hidden');
        adminPanel.scrollIntoView({ behavior: 'smooth' });
        renderAdmin();
        return;
      }
    } catch (e) {}
    
    adminOverlay.classList.remove('hidden');
    adminPassword.value = '';
    adminPassword.focus();
    adminError.classList.add('hidden');
  });
});

// Admin login form submission
adminLoginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const passwordVal = adminPassword.value;
  if (passwordVal === getAdminPassword()) {
    try {
      sessionStorage.setItem('nikkahHeavenAdmin', '1');
    } catch (err) {}
    adminOverlay.classList.add('hidden');
    adminPanel.classList.remove('hidden');
    adminPanel.scrollIntoView({ behavior: 'smooth' });
    renderAdmin();
  } else {
    adminError.classList.remove('hidden');
  }
});

cancelAdmin.addEventListener('click', () => {
  adminOverlay.classList.add('hidden');
});

// Close Admin Dashboard
closeAdmin.addEventListener('click', () => {
  adminPanel.classList.add('hidden');
});

// Admin Logout button
const adminLogoutBtn = document.getElementById('adminLogout');
if (adminLogoutBtn) {
  adminLogoutBtn.addEventListener('click', () => {
    try {
      sessionStorage.removeItem('nikkahHeavenAdmin');
    } catch (err) {}
    adminPanel.classList.add('hidden');
    alert('Logged out from admin panel.');
  });
}

// Change Admin Password Form handler
const changePasswordForm = document.getElementById('changePasswordForm');
const currentPasswordInput = document.getElementById('currentPassword');
const newPasswordInput = document.getElementById('newPassword');
const passwordChangeMsg = document.getElementById('passwordChangeMsg');

if (changePasswordForm) {
  changePasswordForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const currentPw = currentPasswordInput.value.trim();
    const newPw = newPasswordInput.value.trim();
    
    if (currentPw === getAdminPassword()) {
      localStorage.setItem('nikkahHeavenAdminPassword', newPw);
      passwordChangeMsg.textContent = 'Password updated successfully!';
      passwordChangeMsg.classList.remove('hidden');
      changePasswordForm.reset();
      setTimeout(() => {
        passwordChangeMsg.classList.add('hidden');
      }, 3000);
    } else {
      alert('Incorrect current password.');
    }
  });
}

// Matchmaker Tool Logic
const matchmakerModal = document.getElementById('matchmakerModal');
const closeMatchmaker = document.getElementById('closeMatchmaker');
const matchmakerTargetInfo = document.getElementById('matchmakerTargetInfo');
const matchmakerResults = document.getElementById('matchmakerResults');

if (closeMatchmaker) {
  closeMatchmaker.addEventListener('click', () => {
    matchmakerModal.classList.add('hidden');
  });
}

window.matchmakeProfile = function(id) {
  const profiles = loadProfiles();
  const target = profiles.find(p => p.id === id);
  if (!target) return;

  // Render target details in target info container
  matchmakerTargetInfo.innerHTML = `
    <h4 style="margin: 0 0 0.5rem; color: var(--gold); font-size: 1.15rem;">Target Profile: ${target.name}</h4>
    <p style="margin: 0.25rem 0; color: var(--text);">
      <strong>Gender:</strong> ${target.gender} | 
      <strong>Location:</strong> ${target.location || 'N/A'} | 
      <strong>Sect:</strong> ${target.sect || 'N/A'} | 
      <strong>Cast:</strong> ${target.cast || 'N/A'}
    </p>
    <p style="margin: 0.25rem 0; font-size:0.9rem; color: var(--muted);">
      <strong>Looking For:</strong> ${target.lookingFor || 'N/A'}
    </p>
  `;

  // Filter potential matches: opposite gender, approved status
  const matches = profiles.filter(p => {
    return p.status === 'approved' && p.id !== target.id && p.gender !== target.gender;
  });

  // Score matches
  const scoredMatches = matches.map(p => {
    let score = 50; // base score
    const matchingFactors = [];

    // Check location match
    if (p.location && target.location && 
       (p.location.toLowerCase().includes(target.location.toLowerCase()) || 
        target.location.toLowerCase().includes(p.location.toLowerCase()))) {
      score += 15;
      matchingFactors.push('Location matches');
    }

    // Check sect match
    if (p.sect && target.sect && p.sect.toLowerCase() === target.sect.toLowerCase()) {
      score += 15;
      matchingFactors.push('Sect matches');
    }

    // Check cast match
    if (p.cast && target.cast && p.cast.toLowerCase() === target.cast.toLowerCase()) {
      score += 10;
      matchingFactors.push('Cast matches');
    }

    // Check marital status match
    if (p.maritalStatus && target.maritalStatus && p.maritalStatus.toLowerCase() === target.maritalStatus.toLowerCase()) {
      score += 10;
      matchingFactors.push('Marital status matches');
    }

    return { profile: p, score, matchingFactors };
  });

  // Sort by score descending
  scoredMatches.sort((a, b) => b.score - a.score);

  if (!scoredMatches.length) {
    matchmakerResults.innerHTML = '<p style="color: var(--muted); text-align: center; width: 100%; padding: 1.5rem;">No approved opposite-gender profiles available to match.</p>';
  } else {
    matchmakerResults.innerHTML = scoredMatches.map(m => {
      const p = m.profile;
      const contact = p.contactNumber || 'Not provided';
      const photo = p.photo ? `<div class="profile-photo" style="height:120px; width:120px; margin:0;"><img src="${p.photo}" alt="${p.name}" style="border-radius:12px;"/></div>` : '';
      const badgeColor = m.score >= 80 ? '#2ed573' : (m.score >= 65 ? '#ffa502' : '#cca15f');
      
      return `
        <div class="profile-card admin-card" style="display:flex; flex-direction:row; align-items:center; gap:1.25rem; padding:1.25rem; text-align:left;">
          ${photo}
          <div style="flex:1;">
            <h3 style="margin:0; font-size:1.15rem;">${p.name}</h3>
            <p class="profile-subtitle" style="font-size:0.85rem; margin:0.2rem 0; color:var(--muted);">${p.gender || ''} • ${p.location || ''}</p>
            <p style="font-size:0.85rem; margin:0.2rem 0; color:var(--muted);"><strong>Sect:</strong> ${p.sect || 'N/A'} | <strong>Cast:</strong> ${p.cast || 'N/A'}</p>
            <p style="font-size:0.8rem; color:#2ed573; margin:0.3rem 0 0;"><strong>Match details:</strong> ${m.matchingFactors.join(', ') || 'Base match'}</p>
          </div>
          <div style="text-align:right;">
            <div style="font-size:1.5rem; font-weight:800; color:${badgeColor};">${m.score}%</div>
            <p style="font-size:0.75rem; margin:0 0 0.5rem; color:var(--muted);">Compatibility</p>
            <a class="button" style="padding:0.4rem 0.8rem; font-size:0.8rem;" href="https://wa.me/923360520105?text=Admin%20Matchmaker%20Recommendation:%20Introduce%20${encodeURIComponent(target.name)}%20and%20${encodeURIComponent(p.name)}" target="_blank">Connect</a>
          </div>
        </div>
      `;
    }).join('');
  }

  matchmakerModal.classList.remove('hidden');
};

// Purge all data
if (purgeAllBtn) {
  purgeAllBtn.addEventListener('click', () => {
    if (confirm('Purge ALL profiles from this site? This cannot be undone.')) {
      localStorage.setItem('nikkahHeavenProfiles', JSON.stringify([]));
      renderProfiles();
      renderAdmin();
      alert('All profiles removed.');
    }
  });
}

// Toggle Admin Add profile Form
showAddFormBtn.addEventListener('click', () => {
  adminAddForm.classList.toggle('hidden');
});

// Cancel Admin Add profile Form
cancelAddBtn.addEventListener('click', () => {
  adminAddForm.classList.add('hidden');
  adminProfileForm.reset();
});

// Admin Add Profile form submission
adminProfileForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('a_name').value.trim();
  const gender = document.getElementById('a_gender').value;
  const location = document.getElementById('a_location').value.trim();
  const contactNumber = document.getElementById('a_contact').value.trim();
  const status = document.getElementById('a_status').value;

  const newProfile = {
    id: Date.now(),
    name,
    gender,
    location,
    contactNumber,
    status,
    fatherName: '',
    dob: '',
    nid: '',
    heightWeight: '',
    education: '',
    job: '',
    religion: 'Islam',
    sect: '',
    cast: '',
    maritalStatus: 'Single',
    lookingFor: '',
    fatherProfession: '',
    motherStatus: '',
    lifestyle: '',
    house: '',
    address: '',
    brothers: '',
    sisters: '',
    demands: '',
    photo: ''
  };

  const profiles = loadProfiles();
  profiles.unshift(newProfile);
  saveProfiles(profiles);
  renderProfiles();
  renderAdmin();
  
  adminProfileForm.reset();
  adminAddForm.classList.add('hidden');
});

// Public form submission
profileForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fileInput = document.getElementById('photo');
  
  const profile = {
    id: Date.now(),
    name: document.getElementById('name').value.trim(),
    fatherName: document.getElementById('fatherName').value.trim(),
    gender: document.getElementById('gender').value,
    dob: document.getElementById('dob').value,
    nid: document.getElementById('nid').value.trim(),
    heightWeight: document.getElementById('heightWeight').value.trim(),
    education: document.getElementById('education').value.trim(),
    job: document.getElementById('job').value.trim(),
    religion: document.getElementById('religion').value.trim(),
    sect: document.getElementById('sect').value.trim(),
    cast: document.getElementById('cast').value.trim(),
    maritalStatus: document.getElementById('maritalStatus').value,
    lookingFor: document.getElementById('lookingFor').value.trim(),
    location: document.getElementById('location').value.trim(),
    contactNumber: document.getElementById('contactNumber').value.trim(),
    fatherProfession: document.getElementById('fatherProfession').value.trim(),
    motherStatus: document.getElementById('motherStatus').value.trim(),
    lifestyle: document.getElementById('lifestyle').value.trim(),
    house: document.getElementById('house').value,
    address: document.getElementById('address').value.trim(),
    brothers: document.getElementById('brothers').value.trim(),
    sisters: document.getElementById('sisters').value.trim(),
    demands: document.getElementById('demands').value.trim(),
    photo: '',
    status: 'pending'
  };

  const saveAndReset = (p) => {
    const profiles = loadProfiles();
    profiles.unshift(p);
    saveProfiles(profiles);
    renderProfiles();
    renderAdmin();
    profileForm.reset();
    alert('Thank you! Your profile has been submitted for admin review.');
  };

  if (fileInput && fileInput.files && fileInput.files.length) {
    const reader = new FileReader();
    reader.onload = () => {
      profile.photo = reader.result;
      saveAndReset(profile);
    };
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    saveAndReset(profile);
  }
});

// Initial render calls
renderProfiles();
renderAdmin();

// ------------------------
// Theme / Mood selection
// ------------------------
const themeModal = document.getElementById('themeModal');
const chooseLight = document.getElementById('chooseLight');
const chooseDark = document.getElementById('chooseDark');
const skipTheme = document.getElementById('skipTheme');
const changeThemeBtn = document.getElementById('changeThemeBtn');

function applyTheme(theme, persist = true) {
  document.body.classList.remove('theme-light', 'theme-dark');
  if (theme === 'light') document.body.classList.add('theme-light');
  else document.body.classList.add('theme-dark');
  if (persist) localStorage.setItem('nikkahHeavenTheme', theme);
}

function showThemeModal(show = true) {
  if (!themeModal) return;
  if (show) {
    themeModal.setAttribute('aria-hidden', 'false');
    themeModal.style.display = 'grid';
  } else {
    themeModal.setAttribute('aria-hidden', 'true');
    themeModal.style.display = 'none';
  }
}

// Initialize theme on load (default to dark if no saved preference)
try {
  const saved = localStorage.getItem('nikkahHeavenTheme');
  if (saved) {
    applyTheme(saved, false);
  } else {
    // Default to dark (don't auto-show modal) so header button toggles immediately
    applyTheme('dark', false);
  }
} catch (e) { console.error('Theme init error', e); }

if (chooseLight) chooseLight.addEventListener('click', () => { applyTheme('light'); showThemeModal(false); updateThemeButton(); });
if (chooseDark) chooseDark.addEventListener('click', () => { applyTheme('dark'); showThemeModal(false); updateThemeButton(); });
if (skipTheme) skipTheme.addEventListener('click', () => { showThemeModal(false); });

function updateThemeButton() {
  if (!changeThemeBtn) return;
  const current = localStorage.getItem('nikkahHeavenTheme') || (document.body.classList.contains('theme-light') ? 'light' : 'dark');
  if (current === 'light') {
    changeThemeBtn.textContent = '🌙 Dark';
    changeThemeBtn.setAttribute('aria-label', 'Switch to dark theme');
  } else {
    changeThemeBtn.textContent = '☀️ Light';
    changeThemeBtn.setAttribute('aria-label', 'Switch to light theme');
  }
}

if (changeThemeBtn) {
  changeThemeBtn.addEventListener('click', () => {
    const current = localStorage.getItem('nikkahHeavenTheme') || (document.body.classList.contains('theme-light') ? 'light' : 'dark');
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next);
    updateThemeButton();
  });
}

// Set initial header button label
updateThemeButton();
