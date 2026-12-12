const readButton = document.querySelector("#read-button");
const letter = document.querySelector("#letter");
const responseMessage = document.querySelector("#response-message");

readButton.addEventListener("click", () => {
  const isExpanded = readButton.getAttribute("aria-expanded") === "true";
  readButton.setAttribute("aria-expanded", String(!isExpanded));
  readButton.innerHTML = isExpanded
    ? 'Baca pesanku <span aria-hidden="true">↓</span>'
    : 'Tutup pesanku <span aria-hidden="true">↑</span>';
  letter.hidden = isExpanded;

  if (!isExpanded) {
    letter.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
});

document.querySelector("#forgive-button").addEventListener("click", () => {
  responseMessage.textContent = "Terima kasih sudah mau memaafkan aku. Aku akan berusaha lebih baik 🤍";
});

document.querySelector("#time-button").addEventListener("click", () => {
  responseMessage.textContent = "gak ada itu butuh waktu, pantat.";
});