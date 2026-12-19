(() => {
  let activePrompt = null;

  window.mamuConfirmSignOut = () => {
    if (activePrompt) return activePrompt;
    activePrompt = new Promise((resolve) => {
      const overlay = document.createElement("div");
      overlay.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:20px;background:rgba(15,23,42,.58);font:16px system-ui,-apple-system,Segoe UI,sans-serif";
      const dialog = document.createElement("section");
      dialog.setAttribute("role", "alertdialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.setAttribute("aria-labelledby", "mamuSignOutTitle");
      dialog.style.cssText = "width:min(100%,360px);padding:24px;border:1px solid #e2e8f0;border-radius:18px;background:#fff;color:#111827;box-shadow:0 18px 55px rgba(0,0,0,.25)";
      const title = document.createElement("h2");
      title.id = "mamuSignOutTitle";
      title.textContent = "Sign out of this device?";
      title.style.cssText = "margin:0 0 22px;font-size:20px;font-weight:750";
      const actions = document.createElement("div");
      actions.style.cssText = "display:flex;justify-content:flex-end;gap:10px";
      const noButton = document.createElement("button");
      noButton.type = "button";
      noButton.textContent = "No";
      noButton.style.cssText = "min-width:82px;padding:11px 16px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#1f2937;font:inherit;font-weight:650;cursor:pointer";
      const yesButton = document.createElement("button");
      yesButton.type = "button";
      yesButton.textContent = "Yes";
      yesButton.style.cssText = "min-width:82px;padding:11px 16px;border:0;border-radius:10px;background:#dc2626;color:#fff;font:inherit;font-weight:700;cursor:pointer";
      const finish = (confirmed) => {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        activePrompt = null;
        resolve(confirmed);
      };
      noButton.addEventListener("click", () => finish(false));
      yesButton.addEventListener("click", () => finish(true));
      overlay.addEventListener("keydown", (event) => {
        if (event.key === "Escape") finish(false);
      });
      actions.appendChild(noButton);
      actions.appendChild(yesButton);
      dialog.appendChild(title);
      dialog.appendChild(actions);
      overlay.appendChild(dialog);
      document.body.appendChild(overlay);
      noButton.focus();
    });
    return activePrompt;
  };
})();
