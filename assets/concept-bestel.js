/* Demo-bestelflow voor de concepten: verstuurt niets, toont enkel het bevestigingsscherm. */
(() => {
  const PRIJS = 15; // placeholder, zie design.md → Open Questions
  const IBAN = 'BE00 0000 0000 0000';
  const BEGUNSTIGDE = 'Vlammetje voor De Warmste Week';
  const euro = (n) => n.toLocaleString('nl-BE', { style: 'currency', currency: 'EUR' });

  document.querySelectorAll('[data-bestel]').forEach((form) => {
    const aantal = form.querySelector('[name="aantal"]');
    const totaal = form.querySelector('[data-totaal]');
    const update = () => { if (totaal) totaal.textContent = euro(PRIJS * (+aantal.value || 1)); };
    aantal?.addEventListener('input', update);
    update();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const naam = form.querySelector('[name="naam"]').value.trim();
      const n = +aantal.value || 1;
      const doel = form.parentElement.querySelector('[data-bevestiging]');
      doel.innerHTML = `
        <h3>Dankjewel, ${naam.replace(/[<>&"]/g, '')}! 🔥</h3>
        <p>Je bestelde <strong>${n} totebag${n > 1 ? 's' : ''}</strong>. Schrijf <strong>${euro(PRIJS * n)}</strong> over naar:</p>
        <dl>
          <dt>Rekening</dt><dd>${IBAN}</dd>
          <dt>Begunstigde</dt><dd>${BEGUNSTIGDE}</dd>
          <dt>Mededeling</dt><dd>Totebag – ${naam.replace(/[<>&"]/g, '')}</dd>
        </dl>
        <p class="klein">Dit is een concept: er werd niets verstuurd.</p>`;
      form.hidden = true;
      doel.hidden = false;
      doel.tabIndex = -1;
      doel.focus();
    });
  });
})();
