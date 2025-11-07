chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === 'fetchTrainData') {
    fetch(msg.url)
      .then(res => res.text())
      .then(html => {
        sendResponse({ html });  // <— sendet zurück ans Content Script
      })
      .catch(err => {
        sendResponse({ error: err.toString() });
      });
    return true; // <— hält den Port offen, bis sendResponse ausgeführt wurde!
  }
});
