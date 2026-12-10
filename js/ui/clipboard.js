export function copyWithFallback(text, editor) {
  const temporaryInput = document.createElement("textarea");
  temporaryInput.value = text;
  temporaryInput.setAttribute("readonly", "");
  temporaryInput.style.position = "fixed";
  temporaryInput.style.top = "-1000px";
  temporaryInput.style.opacity = "0";
  document.body.append(temporaryInput);
  temporaryInput.select();
  temporaryInput.setSelectionRange(0, temporaryInput.value.length);

  try {
    return document.execCommand("copy");
  } finally {
    temporaryInput.remove();
    editor.focus();
  }
}
