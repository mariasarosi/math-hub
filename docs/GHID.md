# Ghid: cum modifici Math Hub

## Pornești aplicația

1. Deschide folderul proiectului în VS Code.
2. Deschide terminalul din meniul **Terminal**, **New Terminal**.
3. Scrie `npm run dev` și apasă Enter.
4. Deschide http://localhost:3000 în browser.

Cât timp rulează, orice fișier salvat cu **Ctrl+S** se vede imediat în browser. O oprești cu **Ctrl+C** în terminal.

## Ce schimbi din aplicație, fără cod

Primul cont creat este al tău, de profesor. Oricine își face cont după tine este elev.

Intră cu contul tău. De acolo adaugi și modifici lecții, capitole, fișiere PDF, teste și note.

## Ce schimbi din cod

| Vreau să schimb | Deschid fișierul |
| --- | --- |
| Culorile din toată aplicația | `src/app/globals.css`, lista de sus |
| Textele primei pagini și ordinea cardurilor | `src/app/page.tsx`, lista `cards` |
| Sfera luminoasă: viteză, culori | `src/lib/glow.ts`, `TURN_SECONDS` este timpul unei rotații |
| Întrebarea de pe prima pagină | `src/components/question-preview.tsx` |
| Notițele scrise de mână | `src/components/hand.tsx`. În pagini apar ca `<Note>text</Note>`; pune cel mult una sau două pe pagină |
| Imaginile de pe carduri și culorile lor | `src/components/scenes.tsx` |
| Forma și viteza figurilor | `src/lib/figures.ts` |
| Meniul din stânga | `src/components/nav.tsx` |
| Logoul | `src/components/logo.tsx` și `src/app/icon.svg` |
| Ce vede elevul sau profesorul pe „Acasă” | `src/app/panou/page.tsx` |
| Pagina unei lecții | `src/app/panou/resurse/[id]/page.tsx` |
| Pagina de progres | `src/components/progress-view.tsx` |
| Cum se calculează nota | `src/lib/grading.ts` |
| Mărimea maximă a fișierelor și examenele | `src/lib/constants.ts` |
| Lecțiile și testele cu care pornește aplicația | `src/db/seed/` |
| Cum răspunde asistentul | `src/server/assistant.ts` |
| Butoanele și imaginea din ora live | `src/components/live/room.tsx` |

Dacă nu știi unde este un text, apasă **Ctrl+Shift+F** în VS Code și caută-l. Îți arată fișierul.

## Unde este fiecare lucru

- `src/app`: paginile. Folderul are același nume ca adresa: `src/app/panou/teste` este pagina `/panou/teste`.
- `src/components`: bucățile din care sunt făcute paginile, cum ar fi butoane și formulare.
- `src/server`: citește din baza de date. În `src/server/actions` sunt salvările și ștergerile.
- `src/db`: tabelele bazei de date.
- `src/lib`: funcții mici, cum ar fi nota și căutarea.

Nu modifica `node_modules`, `.next` și `.data`. Se creează singure.

## Datele

Pe calculatorul tău, datele stau în folderul `.data`, care nu ajunge pe GitHub.

Ca să o iei de la zero, oprește aplicația cu **Ctrl+C**, scrie `npm run db:reset`, apoi `npm run dev`. Se șterge tot ce ai adăugat local, inclusiv conturile. La prima intrare îți creezi din nou contul de profesor.

## Salvezi modificările pe GitHub

```
npm run lint
git add .
git commit -m "Ce am schimbat"
git push
```

Dacă prima comandă arată o eroare, repar-o înainte să trimiți.

## Dacă ceva nu merge

| Ce vezi | Ce faci |
| --- | --- |
| `npm` nu este recunoscut | Închide VS Code și deschide-l din nou |
| `Missing script: "dev"` | Terminalul nu este în folderul proiectului. Deschide folderul `math-hub` în VS Code |
| `Cannot find module` | Scrie `npm install` |
| Pagina are eroare după o modificare | Apasă **Ctrl+Z** în fișier până merge din nou, apoi salvează |
| Datele locale sunt stricate | `npm run db:reset` |

## Cum pui aplicația pe internet

1. Intră pe [neon.com](https://neon.com) cu contul de GitHub și fă un proiect gratuit. Alege regiunea Frankfurt. Apasă **Connect** și copiază adresa care începe cu `postgresql://`.
2. Intră pe [vercel.com/new](https://vercel.com/new) cu contul de GitHub și alege `math-hub`.
3. La **Environment Variables** scrie `DATABASE_URL`, iar la valoare lipește adresa copiată. Apasă **Deploy**.
4. Deschide site-ul și creează-ți imediat contul. Primul cont este al profesorului, așa că fă asta înainte să trimiți linkul cuiva.

După aceea, site-ul se actualizează singur la fiecare `git push`. Adresa bazei de date este ca o parolă: nu o trimite nimănui.

Fișierul `.env.local`, dacă îl folosești, conține parole. Nu îl trimite nimănui și nu îl pune pe GitHub.
