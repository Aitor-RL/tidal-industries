/* Ilustraciones vectoriales originales. Contornos comunes para que cada recurso
   sea reconocible en el mapa y en las tarjetas de construcción. */
const illustrations = {
  cash:<>
    <path d="M5 22 42 8l16 9v25L21 57 5 48Z" fill="#08726d"/>
    <path d="M5 22 42 8l16 9L21 33Z" fill="#8ae7a2"/>
    <path d="m6 31 15 9 36-15M6 39l15 9 36-15" stroke="#90f7bb"/>
    <path d="m18 18 15 9v25l11-5V23L28 14Z" fill="#fff3cd"/>
    <circle cx="44" cy="40" r="16" fill="#dc7726"/>
    <circle cx="44" cy="37" r="16" fill="#ffc638"/>
    <path d="M34 33Q37 27 43 27" stroke="#fff3aa"/>
    <path d="M48 32c-10-4-12 5-4 5s7 10-5 5M44 28v18" stroke="#ae531a"/>
  </>,
  plates: <>{[19,8,-3].map((dy,index)=><g key={dy} transform={'translate(0 '+dy+')'}>
    <path d="M6 23 34 12l23 8v7L28 39 6 30Z" fill="#28567c"/>
    <path d="M6 23l22 8v8L6 30Z" fill="#669bad"/>
    <path d="M6 23 34 12l23 8-29 12Z" fill={index===2?'#b9ebf5':'#74b9d1'}/>
    <path d="m13 23 20-8m-11 9 10 4 17-7" stroke="#efffff" strokeWidth="2" fill="none"/>
    <path d="M37 32 48 28" stroke="#53cddb" strokeWidth="2"/>
  </g>)}</>,
  raw:<>
    <path fill="#805d9e" d="m8 26 6-14 7 2 3 8 8 5-6 15Z"/>
    <path fill="#f3ac4a" d="M9 10h10v7H9z" transform="rotate(18 14 13)"/>
    <path fill="#aaa0d2" d="m20 36 7-22 13-7 8 14-9 24Z"/>
    <path fill="#846dc0" d="m31 24 7-11 10 8-1 16-9 4Z"/>
    <path fill="#55bd9a" d="m45 21 9-5 4 9-1 11-12 8-5-8Z"/>
    <path fill="#ad7151" d="M5 28 34 31 59 26l-4 23-22 9-24-6Z"/>
    <path fill="#f6af57" d="m6 31 28 3-1 23-24-6Z"/>
    <path fill="#ffcc76" d="m4 27 30 3 26-5-1 8-25 5-29-3Z"/>
    <path d="M15 39 28 52M29 40 16 50" stroke="#854939" strokeWidth="3" />
    <path d="M40 43 51 40M40 49 51 46"/>
  </>,
  power:<>
    <path fill="#eb8524" d="M29 4h21L40 24h15L23 60h-7l7-25H10Z"/>
    <path fill="#ffcc29" d="M27 4h19L34 24h16L17 60l8-27H9Z"/>
    <path fill="none" stroke="#fff4b8" strokeWidth="4" d="M37 8h-8L18 26"/>
  </>,
  robot:<>
    <path d="M32 17V8"/><circle cx="32" cy="7" r="4" fill="#ff7946"/>
    <rect x="4" y="24" width="56" height="16" rx="5" fill="#5babc0"/>
    <path fill="#ffc047" d="M11 46Q32 37 53 46L57 56H7Z"/>
    <rect x="9" y="14" width="46" height="32" rx="12" fill="#fff9e0"/>
    <rect x="14" y="21" width="36" height="19" rx="8" fill="#163956"/>
    <path stroke="#66f7ed" strokeWidth="4" d="M24 28v5m16-5v5"/>
    <path stroke="#fff9e0" d="M12 52h5m30 0h5"/>
  </>,
  hammer:<>
    <path d="M9 50 40 16l9 9-31 34Q7 61 9 50Z" fill="#cf6232"/>
    <path d="M12 51 34 28" stroke="#ffb951" strokeWidth="4"/>
    <path d="m19 15 9-10 14 5 11 11 6 3-13 15-6-4v-5l-11-9-9 1-9 6q0-6 8-13Z" fill="#6990b0"/>
    <path d="m19 15 9-10 14 5 11 11-10 10-14-12-10-1-8 10Z" fill="#b9e3ed"/>
    <path d="m28 10 10 4 9 8" stroke="#fff" fill="none"/>
    <path d="M8 34h10M13 29v10m34 10h9m-4-4v8" stroke="#ea9532" strokeWidth="4"/>
  </>,
  map:<>
    <path fill="#fee59b" d="m5 17 17-7 21 6 14-5 3 36-17 8-21-6-18 6Z"/>
    <path fill="#ffc658" d="M22 10 43 16v39l-21-6Z"/>
    <path fill="#5dd0ba" stroke="none" d="M8 31q9-4 9 3t9 11L8 50Zm33 18q-12-10 7-14l7-9 1 19-13 6Z"/>
    <path d="M13 40Q30 47 27 34T45 24" fill="none" strokeDasharray="3 6"/>
    <path fill="#ff7248" d="M44 34S32 23 32 15a12 12 0 1 1 24 0c0 8-12 19-12 19Z"/>
    <circle cx="44" cy="15" r="5" fill="#fff8e4"/>
  </>,
  book:<g transform="rotate(10 32 32)">
    <path d="M14 6h37v48H13q-4 0-4-6V14q0-8 5-8Z" fill="#db7532"/>
    <path d="M13 46h39v11H13q-8-4 0-11Z" fill="#fff7d1"/>
    <path d="M17 6h37v40H17Z" fill="#eb9551"/>
    <path d="M22 10h27v31H22Z" fill="#ffba6b" stroke="none"/>
    <path fill="#fff8d8" d="m29 60 5-5 5 5V48H29Z"/>
    <path fill="#fff3c0" d="m35 13 3 7 8 2-6 6 1 8-6-4-7 4 1-8-5-6 8-2Z"/>
  </g>,
  net:<g transform="rotate(-8 32 32)">
    <path d="M6 51 26 34l7 6-21 19q-8 0-6-8Z" fill="#b45c32"/>
    <path d="m10 53 15-13" stroke="#f6b549" strokeWidth="3"/>
    <path d="M19 18c-2 17 4 36 22 36 11 0 20-22 18-31Z" fill="#80d8d6"/>
    <path d="m20 24 26 28m-21-25 24 22M36 29l18 13m-9-14 11 7M24 42l10-17m-4 24 15-22m-8 26 17-27m-9 25 12-18" fill="none" stroke="#287589" strokeWidth="2"/>
    <ellipse cx="39" cy="21" rx="21" ry="11" transform="rotate(9 39 21)" fill="#fffbda"/>
    <ellipse cx="39" cy="21" rx="16" ry="7" transform="rotate(9 39 21)" fill="#288ea2"/>
    <path d="M21 7 17 3M11 15l-6-2m6 11-5 2" stroke="#fffbe0" strokeWidth="4"/>
  </g>,
  star:<><path fill="#ffaf27" d="m32 4 9 17 19 3-14 14 3 19-17-9-17 9 3-19L4 24l19-3Z"/><path d="m22 27 6-1 5-10" fill="none" stroke="#fff1a8" strokeWidth="5"/></>
}
export type ArtName=keyof typeof illustrations
export function Art({name,size=42}:{name:ArtName;size?:number}){
  return <svg className="art" aria-hidden="true" width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="#123851" strokeLinejoin="round" strokeLinecap="round" strokeWidth="3">{illustrations[name]}</svg>
}
