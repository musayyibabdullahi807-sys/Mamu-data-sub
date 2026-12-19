(() => {
  try {
    if (!localStorage.getItem("mamu_token")) {
      window.location.replace("/login.html");
    }
  } catch (_) {
    window.location.replace("/login.html");
  }
})();
