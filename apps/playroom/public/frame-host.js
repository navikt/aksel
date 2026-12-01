const renderer = document.querySelector("iframe");

function updateExample() {
  // Only the fragment comes from Playroom. The destination is always our renderer.
  renderer.contentWindow.location.replace(
    `./frame.html${window.location.hash}`,
  );
}

window.addEventListener("hashchange", updateExample);
updateExample();
