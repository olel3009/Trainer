window.addEventListener('load', () => {
  setTimeout(async () => {
    const elements = document.querySelectorAll('.reise-visualisierung__item');
    console.log(`Gefundene Elemente: ${elements.length}`);

    for (const el of elements) {
      const children = el.querySelectorAll('*');

      for (const child of children) {
        const text = child.textContent.trim();

        // Regex: IC / ICE + Nummer
        if (/^ic(e)?\s*\d+\b/i.test(text)) {
          console.log('🚄 Zug gefunden:', text);

          // Zugdaten abrufen (asynchron)
          const data = await getData(text.toLowerCase());

          if (data?.puenktlichProzent !== undefined) {
            // Anteil verspätet (in %)
            const verspSpaet = 100 - data.puenktlichProzent;
            console.log(`➡️ ${text}: ${verspSpaet}% verspätet`);

            // Visuelle Hervorhebung (z. B. rot gefüllter Balken)
            const bar = el.querySelector('.verbindungsabschnitt-visualisierung__verkehrsmittel');
            if (bar) {
              bar.style.position = 'relative';
              bar.style.background = `linear-gradient(to right, rgba(255,0,0,0.7) ${verspSpaet}%, rgba(0,255,0,0.5) ${verspSpaet}%)`;
              bar.title = `Verspätung: ${data.verspMinuten} Min (${verspSpaet} %)`;
            }
          }
        }
      }
    }
  }, 3000);
});


function getData(train) {
  const url = 'https://www.zugfinder.net/de/zug-' + train.replace(" ", "_").toUpperCase();

  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: 'fetchTrainData', url }, (response) => {
      if (response?.error) {
        console.error('Fehler:', response.error);
        resolve(null);
        return;
      }

      const doc = new DOMParser().parseFromString(response.html, 'text/html');

      const versp = [...doc.querySelectorAll('h3')]
        .find(h => h.textContent.includes('Verspätung'))?.parentElement
        ?.querySelector('.circle__content')?.innerText.trim();

      const puenktlich = [...doc.querySelectorAll('h3')]
        .find(h => h.textContent.includes('Pünktlichkeit'))?.parentElement
        ?.querySelector('.circle__content')?.innerText.trim();

      // Zahlen extrahieren
      const verspMinuten = parseInt(versp?.match(/\d+/)?.[0] || 0);
      const puenktlichProzent = parseInt(puenktlich?.match(/\d+/)?.[0] || 0);

      console.log('🚆', train);
      console.log('∅ Verspätung:', verspMinuten, 'Min.');
      console.log('Pünktlichkeit:', puenktlichProzent, '%');

      resolve({ verspMinuten, puenktlichProzent });
    });
  });
}
