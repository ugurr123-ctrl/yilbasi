const designs:Record<string,string>={
 video:'M12 15h31v26H12z M43 23l11-5v20l-11-5 M23 22l9 6-9 6z',
 christmas:'M32 5l-13 17h7L15 35h9L12 48h40L40 35h9L38 22h7L32 5z M29 48v10h6V48',
 'new-year':'M32 11v8M32 45v8M11 32h8m26 0h8M16 16l6 6m20 20 6 6M16 48l6-6m20-20 6-6M32 24l3 5 5 3-5 3-3 5-3-5-5-3 5-3z',
 family:'M9 31l23-18 23 18M16 29v21h32V29M32 45l-10-9c-3-8 7-10 10-4 3-6 13-4 10 4z',
 friends:'M8 15h33v22H24l-9 6v-6H8z M44 23h11v22h-5v6l-8-6H27v-5 M15 26h18',
 quick:'M36 7L13 33h16l-2 24 24-31H35z',
 team:'M10 11l21 11v22L10 33z M54 11L33 22v22l21-11z M31 44l-8 8m10-8 8 8',
 midnight:'M32 8a23 23 0 1 0 0 46 23 23 0 1 0 0-46z M32 17v15h9 M8 16l5 5m38 0 5-5',
 'santa-imposter':'M15 26l6-16 22 2 7 14 M13 27h38v7H13z M18 40q14 16 28 0M25 38v3m14-3v3',
 'christmas-charades':'M11 21h24v14c-5 14-18 14-24 0z M33 15l20 2-2 16q-4 12-11 10 M16 29h4m6 0h4m-12 8q6 4 10 0m13-13h5',
 'christmas-trivia':'M12 15h40v30H29l-8 7v-7h-9z M26 26q0-6 6-6t6 6c0 4-6 4-6 8m0 4v1',
 'christmas-bingo':'M13 13h38v38H13z M13 25h38m-38 13h38M25 13v38m13-38v38M41 45l3 3 5-6',
 'gift-thief':'M13 27h38v7H13z M16 34v17h32V34M32 28v23m0-24c-24-1-13-17-6-9zm0 0c24-1 13-17 6-9z',
 'naughty-nice':'M32 51C14 40 11 26 19 22q8-4 13 4 6-8 13-4c8 4 5 18-13 29z M24 13l-6 5m22-5 6 5M25 35l5 5 9-9',
 'midnight-rush':'M28 10h8m-4 0v5m13 4 4-4M17 24a18 18 0 1 1-2 20M32 24v10l8 5M7 30h17M9 37h12',
 'predict-2027':'M32 10a17 17 0 1 0 0 34 17 17 0 1 0 0-34z M22 45l-4 9h28l-4-9M32 16v18m-9-9h18',
 'resolution-guess':'M16 10h27l6 6v38H16z M42 10v8h7M22 30l4 4 7-8m-11 17h19',
 'year-in-review':'M10 16h44v36H10z M10 24h44M22 11v10m20-10v10m-25 26 11-13 9 8 6-6 8 11',
 'dont-melt':'M32 17a8 8 0 1 0 0 16 8 8 0 1 0 0-16z M26 31a14 14 0 1 0 12 0M24 16h17m-6-8H29v8m-4 29q7 5 14 0',
 'christmas-pictionary':'M17 41l-4 10 11-4 26-27-7-7z M39 17l7 7M31 51h20M11 21q6-11 14-9',
 'would-you-rather':'M32 51V31m0 0 13-14m-13 14L19 17m-9 0h9v9m26 0v-9h9',
 'most-likely-to':'M19 17a7 7 0 1 0 0 14 7 7 0 1 0 0-14z M10 48q0-13 9-13t9 13M42 13l3 8 9 1-7 6 2 9-7-5-7 5 2-9-7-6 9-1z',
 'never-have-i-ever':'M19 49V27q3-6 6 0v-9q3-7 6 0v-5q3-7 6 0v6q3-6 6 0v16l5-5q7-2 6 4L43 49z',
 'truth-or-dare-party':'M32 8l23 24-23 24L9 32z M27 25q0-5 5-5 6 0 5 5 0 4-5 6v4m0 6v1',
 'five-second-challenge':'M15 20h34v27H15z M22 12h20 M24 26h13l-1 5H25v8h12 M15 51h34',
 'reindeer-challenge':'M23 27C14 20 13 15 9 11m9 11v-8m23 13c9-7 10-12 14-16m-9 11v-8M17 31l8 5m22-5-8 5M32 25c12 0 13 25 0 28-13-3-12-28 0-28z M29 43h6',
 'christmas-taboo':'M12 14h40v29H28l-10 7v-7h-6z M24 22l16 15m0-15L24 37',
 'heads-up':'M22 16h20v23H22z M28 33h8 M18 45l14 8 14-8M13 22l-4 8 4 8m38-16 4 8-4 8'
};
export function SeasonArt({kind}:{kind:string}){
 return <svg className="season-art" viewBox="0 0 72 72" aria-hidden="true">
   <circle cx="36" cy="36" r="34" fill="currentColor" opacity=".08"/>
   <circle cx="36" cy="36" r="31" fill="none" stroke="currentColor" strokeDasharray="1 4" opacity=".36"/>
   <path d={designs[kind]??designs.christmas} transform="translate(10 10) scale(.82)" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
 </svg>;
}
