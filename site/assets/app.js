function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }

  return new Promise((resolve, reject) => {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();

    try {
      const copied = document.execCommand("copy");
      document.body.removeChild(area);
      if (copied) {
        resolve();
      } else {
        reject(new Error("Copy command was rejected."));
      }
    } catch (error) {
      document.body.removeChild(area);
      reject(error);
    }
  });
}

document.addEventListener("click", async (event) => {
  const printButton = event.target.closest("[data-print]");
  if (printButton) {
    window.print();
    return;
  }

  const copyButton = event.target.closest("[data-copy]");
  if (!copyButton) return;

  const card = copyButton.closest(".code-card");
  const code = card ? card.querySelector("pre code") : null;
  if (!code) return;

  const original = copyButton.textContent;
  try {
    await copyText(code.textContent);
    copyButton.textContent = "Copied";
    copyButton.classList.add("is-copied");
  } catch (error) {
    copyButton.textContent = "Select and copy";
    copyButton.classList.add("is-copied");
  }

  window.setTimeout(() => {
    copyButton.textContent = original;
    copyButton.classList.remove("is-copied");
  }, 1800);
});
