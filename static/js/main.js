const DEPTS = ['Producción', 'Ventas', 'Adm.'];
const BAR_CLASSES = ['bar-fill-0', 'bar-fill-1', 'bar-fill-2'];

function getMatrix() {
  const A = [];
  for (let i = 0; i < 3; i++) {
    const row = [];
    for (let j = 0; j < 3; j++) {
      row.push(parseFloat(document.getElementById(`a${i}${j}`).value) || 0);
    }
    A.push(row);
  }
  return A;
}

function getDemand() {
  return [
    parseFloat(document.getElementById('d0').value) || 0,
    parseFloat(document.getElementById('d1').value) || 0,
    parseFloat(document.getElementById('d2').value) || 0,
  ];
}

function resetToExample() {
  const exampleA = [[0.2, 0.1, 0.3], [0.3, 0.4, 0.1], [0.1, 0.2, 0.2]];
  const exampleD = [100, 80, 50];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      document.getElementById(`a${i}${j}`).value = exampleA[i][j];
  for (let i = 0; i < 3; i++)
    document.getElementById(`d${i}`).value = exampleD[i];
}

async function calcular() {
  const btn = document.getElementById('btn-calc');
  const btnText = document.getElementById('btn-text');
  const errorBox = document.getElementById('error-box');
  const errorText = document.getElementById('error-text');
  const results = document.getElementById('results');

  btn.disabled = true;
  btnText.textContent = 'Calculando…';
  errorBox.classList.add('hidden');

  const payload = { A: getMatrix(), d: getDemand() };

  try {
    const res = await fetch('/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      errorText.textContent = data.error || 'Error desconocido';
      errorBox.classList.remove('hidden');
      results.classList.add('hidden');
      return;
    }

    renderResults(data, payload.d);
    results.classList.remove('hidden');
    results.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  } catch (e) {
    errorText.textContent = 'No se pudo conectar con el servidor. Asegúrate de que Flask esté corriendo.';
    errorBox.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btnText.textContent = 'Calcular producción total';
  }
}

function renderResults(data, d) {
  const { x, x_20, inv, I_minus_A, total, total_20 } = data;

  // Cards
  const cardsEl = document.getElementById('result-cards');
  cardsEl.innerHTML = x.map((v, i) => `
    <div class="result-card">
      <div class="result-card-label">${DEPTS[i]}</div>
      <div class="result-card-value">${v.toFixed(1)}</div>
      <div class="result-card-unit">unidades</div>
    </div>`).join('');

  // Bars
  const maxX = Math.max(...x);
  const barsEl = document.getElementById('bars');
  barsEl.innerHTML = x.map((v, i) => `
    <div class="bar-row">
      <span class="bar-dept">${DEPTS[i]}</span>
      <div class="bar-track"><div class="bar-fill ${BAR_CLASSES[i]}" style="width:${(v / maxX * 100).toFixed(1)}%"></div></div>
      <span class="bar-num">${v.toFixed(1)}</span>
    </div>`).join('');

  // Scenario summary
  const pct = ((total_20 - total) / total * 100).toFixed(1);
  document.getElementById('scenario-box').innerHTML =
    `Producción actual: <strong>${total.toFixed(1)} uds</strong> en total. 
     Con demanda +20%, se necesitarían <strong>${total_20.toFixed(1)} uds</strong> 
     — un incremento del <strong>${pct}%</strong> en toda la cadena.`;

  // Scenario table
  document.getElementById('scenario-table').innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Sector</th>
          <th>Demanda d</th>
          <th>Producción x</th>
          <th>Con +20% demanda</th>
          <th>Variación</th>
        </tr>
      </thead>
      <tbody>
        ${x.map((v, i) => `
        <tr>
          <td><strong>${DEPTS[i]}</strong></td>
          <td>${d[i].toFixed(0)}</td>
          <td>${v.toFixed(2)}</td>
          <td>${x_20[i].toFixed(2)}</td>
          <td class="delta-pos">+${(x_20[i] - v).toFixed(2)}</td>
        </tr>`).join('')}
        <tr>
          <td><strong>Total</strong></td>
          <td>—</td>
          <td><strong>${total.toFixed(2)}</strong></td>
          <td><strong>${total_20.toFixed(2)}</strong></td>
          <td class="delta-pos"><strong>+${(total_20 - total).toFixed(2)}</strong></td>
        </tr>
      </tbody>
    </table>`;

  // Inverse matrix
  renderMatrix('inv-matrix', inv, 'Leontief (I−A)⁻¹');
  renderMatrix('iminus-matrix', I_minus_A, 'I−A');
}

function renderMatrix(id, matrix, label) {
  document.getElementById(id).innerHTML = `
    <div class="matrix-display">
      <table>
        <thead>
          <tr>
            <th></th>
            ${DEPTS.map(d => `<th>${d}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${matrix.map((row, i) => `
          <tr>
            <td class="row-header">${DEPTS[i]}</td>
            ${row.map(v => `<td>${v.toFixed(4)}</td>`).join('')}
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

function switchTab(btn, tab) {
  document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
  document.getElementById(`tab-${tab}`).classList.remove('hidden');
}
