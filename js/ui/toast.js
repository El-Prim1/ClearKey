export function createToast(toast) {
  let toastTimer = 0;

  return function showToast(message, type) {
    window.clearTimeout(toastTimer);
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, type === "error" ? 10000 : 6000);
  };
}
