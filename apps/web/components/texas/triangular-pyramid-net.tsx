// Joining the three midpoints gives four congruent equilateral triangles.
export function TriangularPyramidNet({locale}:{locale:'en'|'es'}){
  const h=70*Math.sqrt(3);
  const label=locale==='es'?
    'Desarrollo de una pirámide triangular. Cada uno de los cuatro triángulos equiláteros tiene un área de 9 unidades cuadradas. El triángulo central es la base. Los otros se doblan por las líneas discontinuas.':
    'Net of a triangular pyramid. Each of the four equilateral triangles has an area of 9 square units. The center triangle is the base. The others fold along the dashed lines.';
  return <svg data-pyramid-net="" lang={locale} role="img" aria-label={label} viewBox="0 0 300 262"
    style={{display:'block',width:'100%',maxWidth:280,height:'auto',margin:'8px auto'}}>
    <g transform="translate(0 9)" stroke="#193b65" strokeWidth="2.5" strokeLinejoin="round">
      <path d={`M150 0 L10 ${2*h} H290 Z`} fill="#d7edff"/>
      <path d={`M80 ${h} H220 L150 ${2*h} Z`} fill="#ffdf91" strokeDasharray="7 5"/>
    </g>
    <g fill="#123358" textAnchor="middle" fontSize="21" fontWeight="700">
      <text x="150" y="96">9</text>
      <text x="80" y="218">9</text>
      <text x="220" y="218">9</text>
      <text x="150" y="164" fontSize="18">Base</text>
      <text x="150" y="190">9</text>
    </g>
  </svg>;
}
