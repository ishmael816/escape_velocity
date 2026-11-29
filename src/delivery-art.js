// Shared by the browser demo and the self-contained print studio.
globalThis.spliceDeliveryArt = (() => {
  const schools = {
    矿工: { ink: '#526477', icon: 'M2 10Q11 1 25 6L30 11Q21 8 17 10L9 29L5 27L14 9Q8 7 2 10Z' },
    歌者: { ink: '#b83b42', icon: 'M20 3v17q0 8-7 9t-6-5q1-6 9-6V5l12-3v7l-8 2Z' },
    炉匠: { ink: '#207768', icon: 'M13 1h6l1 5 3 1 4-2 4 5-4 4v4l4 4-4 5-4-2-3 1-1 5h-6l-1-5-3-1-4 2-4-5 4-4v-4l-4-4 4-5 4 2 3-1Zm3 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z' },
    掮客: { ink: '#996019', icon: 'M4 10l12-7 12 7v14l-12 7-12-7Zm3 1 9 5 9-5-9-5Zm7 8-7-4v7l7 4Zm4 0v7l7-4v-7Z' }
  };
  const ink = '#272b2b', paper = '#fffcf5';
  function material({field, school}) {
    const suit = schools[school];
    const name = (suit ? school : '任意') + (field ? '在场Ⅰ级牌' : '归档牌');
    const cardBack = `<rect x="6" y="2" width="42" height="66" rx="5" fill="${ink}"/>
      <rect x="10" y="6" width="34" height="58" rx="2" fill="none" stroke="${paper}" stroke-width="1.8"/>
      <path fill="${paper}" d="M18 13h18v4h-5v15h5v4H18v-4h5V17h-5z"/>`;
    const archiveBox = `<g fill="${paper}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round">
      <path d="M5 26h44l-3 33H8z"/>
      <path d="M2 19l8-8h34l8 8v9H2z"/>
      <path d="M3 19h48" fill="none"/></g>
      <path d="M20 31h14" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
    const badge = suit ? `<path transform="translate(16 ${field ? 39 : 34}) scale(.70)" fill="${field ? paper : suit.ink}" fill-rule="evenodd" d="${suit.icon}"/>` : '';
    const drawing = (field ? cardBack : archiveBox) + badge;
    return `<g role="img" aria-label="${name}"><title>${name}</title>${drawing}</g>`;
  }
  function cost(materials,fee) {
    const plus = x => `<path d="M${x-6} 35h12m-6-6v12" fill="none" stroke="${ink}" stroke-width="3"/>`;
    return material(materials[0]) + plus(71)
      + `<g transform="translate(88 0)">${material(materials[1])}</g>` + plus(159)
      + `<g role="img" aria-label="支付金币${Number(fee)}"><circle cx="196" cy="35" r="19" fill="#e8b84e"/><path d="M187 35h18" stroke="${ink}" stroke-width="4"/><text x="211" y="55" font-family="Arial,sans-serif" font-size="25" font-weight="700" fill="${ink}">${Number(fee)}</text></g>`;
  }
  return {schools, cost};
})();
