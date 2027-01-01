const benchmarkTable = document.querySelector('.benchmarks-table');

if (benchmarkTable) {
  const rows = [...benchmarkTable.tBodies[0].rows];
  const columnCount = benchmarkTable.tHead.rows[0].cells.length;

  for (let column = 1; column < columnCount; column += 1) {
    const scores = rows
      .map((row) => Number.parseFloat(row.cells[column].textContent))
      .filter(Number.isFinite);
    const low = Math.min(...scores);
    const high = Math.max(...scores);

    for (const row of rows) {
      const cell = row.cells[column];
      const score = Number.parseFloat(cell.textContent);
      if (!Number.isFinite(score)) continue;

      const position = high === low ? 0.5 : (score - low) / (high - low);
      cell.dataset.heat = String(1 + Math.round(position * 5));
    }
  }
}
