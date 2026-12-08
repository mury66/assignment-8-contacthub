const STORAGE_KEY = "contactHubContacts";

const modal = document.getElementById("contactModal");
const deleteModal = document.getElementById("deleteDialog");
const form = document.getElementById("contactForm");
const search = document.getElementById("contactSearch");
const toastRegion = document.getElementById("toastRegion");

const fields = {
  name: document.getElementById("contactName"),
  phone: document.getElementById("contactPhone"),
  email: document.getElementById("contactEmail"),
  address: document.getElementById("contactAddress"),
  group: document.getElementById("contactGroup"),
  notes: document.getElementById("contactNotes"),
  favorite: document.getElementById("contactFavorite"),
  emergency: document.getElementById("contactEmergency")
};

let contacts = [];
let editingId = null;
let deletingId = null;
let photo = "";
let lastButton = null;

try {
  const savedContacts = JSON.parse(localStorage.getItem(STORAGE_KEY));
  contacts = Array.isArray(savedContacts) ? savedContacts.map((contact) => ({
    id: contact.id || createId(),
    name: contact.name || "",
    phone: contact.phone || "",
    email: contact.email || "",
    address: contact.address || "",
    group: contact.group || "",
    notes: contact.notes || "",
    favorite: contact.favorite === true,
    emergency: contact.emergency === true,
    photo: contact.photo || ""
  })) : [];
} catch {
  contacts = [];
}

render();

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (letter) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[letter]));
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
    return true;
  } catch {
    showToast("Could not save your contacts.", true);
    return false;
  }
}

function createId() {
  return window.crypto && crypto.randomUUID
    ? crypto.randomUUID()
    : Date.now().toString();
}

function showToast(message, error = false) {
  const toast = document.createElement("div");
  toast.className = `alert theme-${error ? "danger" : "success"} shadow-sm mb-2`;
  toast.setAttribute("role", "status");
  toast.innerHTML = `<i class="fa-solid ${error ? "fa-circle-exclamation" : "fa-circle-check"} me-2"></i>${escapeHtml(message)}`;
  toastRegion.append(toast);
  setTimeout(() => toast.remove(), 3500);
}

function initials(name) {
  const words = name.trim().split(/\s+/);
  return ((words[0] && words[0][0] ? words[0][0] : "") +
    (words[1] && words[1][0] ? words[1][0] : "")).toUpperCase() || "?";
}

function avatar(contact, small = false) {
  if (contact.photo) {
    return `<img class="contact-avatar rounded-8 object-fit-cover flex-shrink-0" src="${escapeHtml(contact.photo)}" alt="" width="56" height="56">`;
  }

  const size = small ? "px-2 py-2 text-sm" : "px-3 py-3 text-lg";
  return `<span class="contact-avatar d-inline-flex align-items-center justify-content-center rounded-8 bg-warning fg-white fw-bold flex-shrink-0 ${size}">${escapeHtml(initials(contact.name))}</span>`;
}

function renderCard(contact) {
  const phone = contact.phone.replace(/[^\d+]/g, "");
  const email = contact.email ? `
    <div class="d-flex align-items-center gap-2 mt-2">
      <span class="contact-detail-icon d-inline-flex align-items-center justify-content-center rounded-2 bg-subtle-primary fg-primary p-2"><i class="fa-solid fa-envelope"></i></span>
      <a class="text-sm fg-secondary text-decoration-none text-truncate" href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a>
    </div>` : "";
  const address = contact.address ? `
    <div class="d-flex align-items-center gap-2 mt-2">
      <span class="contact-detail-icon d-inline-flex align-items-center justify-content-center rounded-2 bg-subtle-success fg-success p-2"><i class="fa-solid fa-location-dot"></i></span>
      <span class="text-sm fg-secondary text-truncate">${escapeHtml(contact.address)}</span>
    </div>` : "";
  const group = contact.group ? `<span class="badge bg-subtle-primary fg-primary fw-normal mt-3">${escapeHtml(contact.group)}</span>` : "";

  return `
    <div class="col-12 md:col-6">
      <article class="card shadow-sm rounded-8 h-100 contact-card">
        <div class="card-body p-3">
          <div class="d-flex align-items-start gap-3">
            ${avatar(contact)}
            <div class="min-w-0 flex-grow-1">
              <h3 class="text-md fw-bold text-truncate mb-1" title="${escapeHtml(contact.name)}">${escapeHtml(contact.name)}</h3>
              <div class="d-flex align-items-center gap-2 mt-2">
                <span class="contact-detail-icon d-inline-flex align-items-center justify-content-center rounded-2 bg-subtle-primary fg-primary p-2"><i class="fa-solid fa-phone"></i></span>
                <a class="text-sm fg-secondary text-decoration-none" href="tel:${escapeHtml(phone)}">${escapeHtml(contact.phone)}</a>
              </div>
              ${email}${address}${group}
            </div>
          </div>
        </div>
        <div class="card-footer bg-1 d-flex align-items-center gap-2 p-3">
          <a class="btn btn-icon btn-subtle theme-success rounded-4" href="tel:${escapeHtml(phone)}" aria-label="Call ${escapeHtml(contact.name)}" title="Call"><i class="fa-solid fa-phone"></i></a>
          ${contact.email ? `<a class="btn btn-icon btn-subtle theme-primary rounded-4" href="mailto:${escapeHtml(contact.email)}" aria-label="Email ${escapeHtml(contact.name)}" title="Email"><i class="fa-solid fa-envelope"></i></a>` : ""}
          <span class="flex-grow-1"></span>
          <button class="btn btn-icon btn-subtle theme-warning rounded-4" type="button" data-action="favorite" data-id="${escapeHtml(contact.id)}" aria-label="${contact.favorite ? "Remove from" : "Add to"} favorites" aria-pressed="${contact.favorite}" title="Favorite"><i class="${contact.favorite ? "fa-solid" : "fa-regular"} fa-star"></i></button>
          <button class="btn btn-icon btn-subtle theme-danger rounded-4" type="button" data-action="emergency" data-id="${escapeHtml(contact.id)}" aria-label="${contact.emergency ? "Remove from" : "Add to"} emergency contacts" aria-pressed="${contact.emergency}" title="Emergency"><i class="${contact.emergency ? "fa-solid" : "fa-regular"} fa-heart"></i></button>
          <button class="btn btn-icon btn-subtle theme-secondary rounded-4" type="button" data-action="edit" data-id="${escapeHtml(contact.id)}" aria-label="Edit ${escapeHtml(contact.name)}" title="Edit"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-icon btn-subtle theme-secondary rounded-4" type="button" data-action="delete" data-id="${escapeHtml(contact.id)}" aria-label="Delete ${escapeHtml(contact.name)}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
        </div>
      </article>
    </div>`;
}

function renderQuick(contact) {
  const phone = contact.phone.replace(/[^\d+]/g, "");
  return `
    <div class="d-flex align-items-center gap-2 border-top px-3 py-2">
      ${avatar(contact, true)}
      <span class="text-sm fw-semibold text-truncate flex-grow-1" title="${escapeHtml(contact.name)}">${escapeHtml(contact.name)}</span>
      <a class="btn btn-icon btn-subtle theme-success rounded-4" href="tel:${escapeHtml(phone)}" aria-label="Call ${escapeHtml(contact.name)}"><i class="fa-solid fa-phone"></i></a>
    </div>`;
}

function renderQuickList(listId, emptyId, list) {
  document.getElementById(listId).innerHTML = list.map(renderQuick).join("");
  document.getElementById(emptyId).hidden = list.length > 0;
}

function render() {
  const word = search.value.trim().toLowerCase();
  const filtered = contacts.filter((contact) =>
    [contact.name, contact.phone, contact.email].some((value) =>
      (value || "").toLowerCase().includes(word)
    )
  );

  document.getElementById("contactsGrid").innerHTML = filtered.map(renderCard).join("");
  document.getElementById("contactsEmpty").hidden = filtered.length > 0;
  document.getElementById("emptyTitle").textContent = word ? "No contacts found" : "No contacts yet";
  document.getElementById("emptySubtitle").textContent = word
    ? "Try a different name, phone number, or email"
    : 'Click "Add Contact" to get started';

  document.getElementById("totalCount").textContent = contacts.length;
  document.getElementById("favoriteCount").textContent = contacts.filter((contact) => contact.favorite).length;
  document.getElementById("emergencyCount").textContent = contacts.filter((contact) => contact.emergency).length;
  document.getElementById("contactsSubtitle").textContent =
    `Manage and organize your ${contacts.length} ${contacts.length === 1 ? "contact" : "contacts"}`;

  renderQuickList("favoritesList", "favoritesEmpty", contacts.filter((contact) => contact.favorite));
  renderQuickList("emergencyList", "emergencyEmpty", contacts.filter((contact) => contact.emergency));
}

function clearErrors() {
  ["name", "phone", "email"].forEach((name) => {
    fields[name].removeAttribute("aria-invalid");
    fields[name].nextElementSibling.textContent = "";
  });
}

function setError(name, message) {
  fields[name].setAttribute("aria-invalid", "true");
  fields[name].nextElementSibling.textContent = message;
}

function validate() {
  clearErrors();
  let valid = true;
  const name = fields.name.value.trim();
  const phone = fields.phone.value.trim();
  const email = fields.email.value.trim();

  if (name.length < 2) {
    setError("name", "Enter a name with at least 2 characters.");
    valid = false;
  }

  const digits = phone.replace(/\D/g, "");
  if (!/^[+()\d.\-\s]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
    setError("phone", "Enter a valid phone number with 7 to 15 digits.");
    valid = false;
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError("email", "Enter a valid email address.");
    valid = false;
  }

  if (!valid) document.querySelector('[aria-invalid="true"]').focus();
  return valid;
}

function updatePhotoPreview() {
  const preview = document.getElementById("photoPreview");
  preview.classList.toggle("p-4", !photo);
  preview.classList.toggle("p-0", Boolean(photo));
  preview.innerHTML = photo
    ? `<img class="rounded-circle object-fit-cover" src="${escapeHtml(photo)}" alt="Contact photo preview" width="88" height="88">`
    : '<i class="fa-solid fa-user"></i>';
}

function openModal(contact = null) {
  editingId = contact ? contact.id : null;
  photo = contact ? contact.photo : "";
  lastButton = document.activeElement;
  form.reset();
  clearErrors();

  if (contact) {
    fields.name.value = contact.name;
    fields.phone.value = contact.phone;
    fields.email.value = contact.email;
    fields.address.value = contact.address;
    fields.group.value = contact.group;
    fields.notes.value = contact.notes;
    fields.favorite.checked = contact.favorite;
    fields.emergency.checked = contact.emergency;
  }

  updatePhotoPreview();
  document.getElementById("modalTitle").textContent = contact ? "Edit Contact" : "Add New Contact";
  document.getElementById("saveContact").innerHTML = contact
    ? '<i class="fa-solid fa-floppy-disk me-1"></i> Update Contact'
    : '<i class="fa-solid fa-floppy-disk me-1"></i> Save Contact';
  document.getElementById("contactPhoto").value = "";
  modal.showModal();
  fields.name.focus();
}

function closeModal() {
  if (modal.open) modal.close();
  if (lastButton) lastButton.focus();
}

document.getElementById("openContactModal").addEventListener("click", () => openModal());
document.querySelectorAll(".close-modal").forEach((button) =>
  button.addEventListener("click", closeModal)
);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

search.addEventListener("input", render);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validate()) return;

  const contact = {
    id: editingId || createId(),
    name: fields.name.value.trim(),
    phone: fields.phone.value.trim(),
    email: fields.email.value.trim(),
    address: fields.address.value.trim(),
    group: fields.group.value,
    notes: fields.notes.value.trim(),
    favorite: fields.favorite.checked,
    emergency: fields.emergency.checked,
    photo
  };

  if (editingId) {
    contacts = contacts.map((item) => item.id === editingId ? contact : item);
  } else {
    contacts.push(contact);
  }

  if (!save()) return;
  render();
  closeModal();
  showToast(editingId ? "Contact updated successfully." : "Contact added successfully.");
});

document.getElementById("contactsGrid").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const contact = contacts.find((item) => item.id === button.dataset.id);
  if (!contact) return;

  if (button.dataset.action === "edit") openModal(contact);

  if (button.dataset.action === "delete") {
    deletingId = contact.id;
    lastButton = document.activeElement;
    document.getElementById("deleteMessage").textContent =
      `Are you sure you want to delete ${contact.name}? This action cannot be undone.`;
    deleteModal.showModal();
    document.getElementById("cancelDelete").focus();
  }

  if (button.dataset.action === "favorite") {
    contact.favorite = !contact.favorite;
    if (save()) {
      render();
      showToast(contact.favorite ? "Added to favorites." : "Removed from favorites.");
    }
  }

  if (button.dataset.action === "emergency") {
    contact.emergency = !contact.emergency;
    if (save()) {
      render();
      showToast(contact.emergency ? "Added to emergency contacts." : "Removed from emergency contacts.");
    }
  }
});

document.getElementById("cancelDelete").addEventListener("click", () => {
  if (deleteModal.open) deleteModal.close();
  deletingId = null;
  if (lastButton) lastButton.focus();
});

document.getElementById("confirmDelete").addEventListener("click", () => {
  contacts = contacts.filter((contact) => contact.id !== deletingId);
  if (!save()) return;
  deleteModal.close();
  deletingId = null;
  render();
  showToast("Contact deleted successfully.");
  if (lastButton) lastButton.focus();
});

deleteModal.addEventListener("click", (event) => {
  if (event.target === deleteModal) document.getElementById("cancelDelete").click();
});

document.getElementById("contactPhoto").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    showToast("Choose a valid image file.", true);
    event.target.value = "";
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    showToast("Photo must be 2 MB or smaller.", true);
    event.target.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    photo = reader.result;
    updatePhotoPreview();
  };
  reader.onerror = () => showToast("Could not read this photo.", true);
  reader.readAsDataURL(file);
});
