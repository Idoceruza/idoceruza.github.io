// Shared local SVG drawing and palette for every pencil.
(() => {
  const colors = ['#287649', '#875735', '#c34b40'];
  let serial = 0;
  window.IdoceruzaPencil = { colors, svg(colorIndex, marker = false) {
    const id = `editorial-pencil-${++serial}`;
    const geometry = `<path id="ID-body" d="M0 56Q5 59 9 53Q16 59 23 53Q27 59 32 56V366Q32 370 28 370H4Q0 370 0 366Z"/><pattern id="ID-fibres" width="32" height="112" patternUnits="userSpaceOnUse"><path d="M5 8v29m1 19v31M15 22v18m-1 35v23M27 5v38m-1 16v22" fill="none" stroke="#fff1d2" stroke-width=".45" opacity=".17"/></pattern><clipPath id="ID-barrel"><use href="#ID-body"/></clipPath>`;
    const drawing = `<path d="M2 375Q18 373 36 378Q30 382 10 379Z" fill="#75644c" opacity=".09"/>
<path d="M16 10 32 56Q27 59 23 53Q16 59 9 53Q5 59 0 56Z" fill="#e9cfaa"/><path d="M16 10 32 56Q27 59 23 53Z" fill="#d7b68a"/>
<g fill="none" stroke="#9f774b" stroke-width=".6" opacity=".34"><path d="m13 26-5 24m9-18 1 17m3-15 5 17"/><path d="m10 38-2 8m16-3 2 6"/></g>
<path d="M16 10 20 21Q16 23 12 21Z" fill="currentColor"/><use href="#ID-body" fill="currentColor"/>
<g clip-path="url(#ID-barrel)"><path d="M0 50H9V371H0Z" fill="#f2dcad" opacity=".14"/><path d="M23 50H32V371H23Z" fill="#322a1b" opacity=".2"/>
<use href="#ID-body" fill="url(#ID-fibres)"/><path d="M9 60V364" stroke="#eddbb6" stroke-width=".55" opacity=".32"/>
<path d="M0 365Q16 370 32 365V372H0Z" fill="#d1af7b"/><path d="M0 364Q16 369 32 364" fill="none" stroke="#513e27" stroke-width=".6" opacity=".4"/></g></g>`;
    const marks = ["<circle cx='16' cy='240' r='7'/>", "<rect x='9' y='233' width='14' height='14'/>", "<path d='M16 232 24 247H8Z'/>"];
    return `<svg class="pencil" viewBox="0 0 32 380" preserveAspectRatio="xMidYMax meet" aria-hidden="true" style="color:${colors[colorIndex]}"><defs>${geometry.replaceAll('ID-', id + '-')}</defs>${drawing.replaceAll('ID-', id + '-')}${marker ? `<g fill="white" stroke="#17231e" stroke-width="3">${marks[colorIndex]}</g>` : ''}</svg>`;
  }};
})();
