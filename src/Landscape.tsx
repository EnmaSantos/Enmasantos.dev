// Build a deterministic silhouette so rendering the page never shifts the skyline.
function randomSequence(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

type Point = [number, number]

function ridge(points: Point[], seed: number, trees = false) {
  const next = randomSequence(seed)
  const commands: string[] = []
  function segment([x, y]: Point, [endX, endY]: Point) {
    const width = endX - x
    if (width > 2.5) {
      const midpoint: Point = [(x + endX) / 2, (y + endY) / 2 + (next() - 0.5) * Math.pow(width, 0.8)]
      segment([x, y], midpoint)
      segment(midpoint, [endX, endY])
      return
    }
    commands.push('L' + Math.round(x) + ' ' + Math.round(y))
    if (trees && next() > 0.43) {
      const h = Math.round(5 + next() * 21)
      commands.push('l-2 0 3 -' + h + ' 3 ' + h + ' -3 0')
    }
  }
  for (let i = 1; i < points.length; i++) segment(points[i - 1], points[i])
  return 'M0 560' + commands.join('') + 'L851 560Z'
}

const skyline = [
  ridge([[0,380],[160,300],[225,325],[402,202],[449,245],[480,221],[535,253],[620,205],[665,242],[730,158],[850,240]], 12),
  ridge([[0,340],[110,375],[310,290],[360,312],[420,278],[480,310],[599,254],[635,271],[792,194],[850,223]], 64),
  ridge([[0,366],[185,343],[235,360],[322,348],[450,371],[540,338],[653,315],[735,269],[850,254]], 30, true),
  ridge([[0,312],[240,335],[347,358],[528,420],[723,372],[850,344]], 68, true),
  ridge([[0,439],[200,422],[345,474],[464,458],[649,415],[769,371],[850,327]], 32, true),
]
const random = randomSequence(327)
const stars = Array.from({ length: 105 }, () => ({
  cx: Math.round(random() * 850), cy: Math.round(random() * 300),
  r: random() * 1.15 + 0.25, opacity: random() * 0.7 + 0.22,
}))

export default function Landscape() {
  return (
    <svg className="landscape" viewBox="0 0 850 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="sky" cx=".64" cy=".52" r=".63">
          <stop stopColor="#c3d9a0" />
          <stop offset=".25" stopColor="#448b81" />
          <stop offset=".58" stopColor="#163f42" />
          <stop offset="1" stopColor="#0a1214" />
        </radialGradient>
        <linearGradient id="haze" x2="0" y2="1">
          <stop stopColor="#0a1214" stopOpacity="0" offset=".74" />
          <stop stopColor="#0a1214" offset="1" />
        </linearGradient>
        <path id="fir" fill="#0a1618" d="M0 0l-5 24 3-2-7 21 5-2-9 22 6-4-10 22 12-4-1 11h13l-2-11 12 4-10-22 6 4-9-22 5 2-7-21 3 2Z"/>
      </defs>
      <rect width="850" height="560" fill="url(#sky)" />
      <g fill="#d4fff1">{stars.map((star, i) => <circle key={i} {...star} />)}</g>
      {skyline.map((d, i) => <path key={i} d={d} fill={['#387873','#225653','#173f40','#102f32','#0b2022'][i]} />)}
      {[[805,202,2.7],[775,277,1.9],[731,325,1.3],[704,356,1.1],[665,360,1.5],[598,397,1],[420,392,1.3],[446,425,.7],[385,406,1]].map(([x,y,s]) =>
        <use key={x} href="#fir" transform={`translate(${x} ${y}) scale(${s})`} />)}
      <rect width="850" height="560" fill="url(#haze)" />
    </svg>
  )
}
