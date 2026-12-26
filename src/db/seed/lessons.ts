import type { Level } from "../../lib/constants";

type SeedLesson = { key: string; title: string; summary: string; minutes: number; content: string };
type SeedChapter = { title: string; description: string; level: Level; lessons: SeedLesson[] };

// String.raw keeps the backslashes that LaTeX needs.
const md = String.raw;

export const seedChapters: SeedChapter[] = [
  {
    title: "Calcul algebric",
    description: "Radicali, formule de calcul prescurtat și descompuneri în factori.",
    level: "Evaluarea Națională",
    lessons: [
      {
        key: "radicali",
        title: "Radicali: scoaterea și introducerea factorilor",
        summary: "Cum simplifici un radical și cum raționalizezi numitorul unei fracții.",
        minutes: 20,
        content: md`
## Definiție

Pentru $a \ge 0$, radicalul $\sqrt{a}$ este numărul **pozitiv** al cărui pătrat este $a$. De aici rezultă o regulă importantă, valabilă pentru orice număr real $x$:

$$\sqrt{x^2} = |x|$$

## Scoaterea factorilor de sub radical

Descompui numărul astfel încât să apară un pătrat perfect, apoi îl scoți în față:

$$\sqrt{72} = \sqrt{36 \cdot 2} = 6\sqrt{2}$$

În general, pentru $a, b \ge 0$, avem $\sqrt{a^2 b} = a\sqrt{b}$.

## Raționalizarea numitorului

Nu lăsăm radicali la numitor. Dacă numitorul este $\sqrt{b}$, amplifici fracția cu $\sqrt{b}$:

$$\frac{6}{\sqrt{3}} = \frac{6\sqrt{3}}{3} = 2\sqrt{3}$$

Dacă numitorul este o sumă, amplifici cu **conjugata** ei:

$$\frac{1}{\sqrt{5}-2} = \frac{\sqrt{5}+2}{(\sqrt{5})^2 - 2^2} = \sqrt{5}+2$$

## Cum se aplică la examen

Calculează $\sqrt{50} - \sqrt{18} + \sqrt{8}$.

1. Scoți factorii: $\sqrt{50}=5\sqrt2$, $\sqrt{18}=3\sqrt2$, $\sqrt{8}=2\sqrt2$.
2. Aduni termenii asemenea: $5\sqrt2 - 3\sqrt2 + 2\sqrt2 = 4\sqrt2$.

> Greșeală frecventă: $\sqrt{a+b}$ **nu** este egal cu $\sqrt a + \sqrt b$. De exemplu, $\sqrt{9+16}=5$, nu $7$.
`,
      },
      {
        key: "formule",
        title: "Formule de calcul prescurtat",
        summary: "Pătratul sumei, pătratul diferenței și diferența de pătrate.",
        minutes: 25,
        content: md`
## Formulele

| Formula | Dezvoltarea |
| --- | --- |
| Pătratul sumei | $(a+b)^2 = a^2 + 2ab + b^2$ |
| Pătratul diferenței | $(a-b)^2 = a^2 - 2ab + b^2$ |
| Diferența de pătrate | $(a-b)(a+b) = a^2 - b^2$ |

## De ce apare termenul din mijloc

Desfacem parantezele: $(a+b)(a+b) = a^2 + ab + ba + b^2$. Cei doi termeni $ab$ și $ba$ sunt egali, deci se adună în $2ab$.

## Descompunerea în factori

Citite de la dreapta la stânga, formulele transformă o sumă în produs:

$$x^2 - 9 = (x-3)(x+3)$$
$$x^2 + 10x + 25 = (x+5)^2$$

## Cum se aplică la examen

Arată că $x^2 - 6x + 10 > 0$ pentru orice număr real $x$.

Formezi un pătrat perfect: $x^2 - 6x + 10 = (x-3)^2 + 1$. Un pătrat este cel puțin $0$, deci expresia este cel puțin $1$.
`,
      },
    ],
  },
  {
    title: "Geometrie plană",
    description: "Triunghiul dreptunghic: teorema lui Pitagora și elemente de trigonometrie.",
    level: "Evaluarea Națională",
    lessons: [
      {
        key: "pitagora",
        title: "Teorema lui Pitagora",
        summary: "Legătura dintre catete și ipotenuză, și cum recunoști un triunghi dreptunghic.",
        minutes: 20,
        content: md`
## Enunț

Într-un triunghi dreptunghic, pătratul ipotenuzei este egal cu suma pătratelor catetelor. Dacă unghiul drept este în $A$:

$$BC^2 = AB^2 + AC^2$$

## Aflarea unei catete

Din aceeași relație, $AB^2 = BC^2 - AC^2$. Dacă $BC = 13$ cm și $AC = 5$ cm, atunci $AB = \sqrt{169-25} = \sqrt{144} = 12$ cm.

## Reciproca teoremei

Dacă într-un triunghi pătratul unei laturi este egal cu suma pătratelor celorlalte două, triunghiul este dreptunghic, iar unghiul drept se opune laturii mai mari.

Triunghiul cu laturile $6$, $8$ și $10$ este dreptunghic, pentru că $36 + 64 = 100$.

## Cum se aplică la examen

Diagonala unui pătrat de latură $\ell$ împarte pătratul în două triunghiuri dreptunghice:

$$d^2 = \ell^2 + \ell^2 \quad\Rightarrow\quad d = \ell\sqrt{2}$$

La fel, înălțimea triunghiului echilateral de latură $\ell$ este $h = \dfrac{\ell\sqrt3}{2}$.
`,
      },
      {
        key: "trigonometrie",
        title: "Sinus, cosinus, tangentă",
        summary: "Rapoartele constante dintr-un triunghi dreptunghic și valorile pentru 30°, 45° și 60°.",
        minutes: 25,
        content: md`
## Definiții

Pentru un unghi ascuțit $u$ al unui triunghi dreptunghic:

$$\sin u = \frac{\text{cateta opusă}}{\text{ipotenuză}} \qquad \cos u = \frac{\text{cateta alăturată}}{\text{ipotenuză}} \qquad \operatorname{tg} u = \frac{\text{cateta opusă}}{\text{cateta alăturată}}$$

## Tabelul valorilor

| Unghi | $30^\circ$ | $45^\circ$ | $60^\circ$ |
| --- | --- | --- | --- |
| $\sin$ | $\frac12$ | $\frac{\sqrt2}{2}$ | $\frac{\sqrt3}{2}$ |
| $\cos$ | $\frac{\sqrt3}{2}$ | $\frac{\sqrt2}{2}$ | $\frac12$ |
| $\operatorname{tg}$ | $\frac{\sqrt3}{3}$ | $1$ | $\sqrt3$ |

## Cum se aplică la examen

Un copac face o umbră de $6$ m când razele soarelui cad sub un unghi de $60^\circ$ față de sol. Înălțimea este cateta opusă unghiului, iar umbra este cateta alăturată:

$$h = 6 \cdot \operatorname{tg} 60^\circ = 6\sqrt3 \approx 10{,}4 \text{ m}$$
`,
      },
    ],
  },
  {
    title: "Geometrie în spațiu",
    description: "Arii și volume pentru prismă și piramidă.",
    level: "Evaluarea Națională",
    lessons: [
      {
        key: "prisma",
        title: "Prisma dreaptă, cubul și paralelipipedul",
        summary: "Arie laterală, arie totală, volum și diagonala paralelipipedului.",
        minutes: 30,
        content: md`
## Formule

Notăm cu $P_b$ perimetrul bazei, cu $A_b$ aria bazei și cu $h$ înălțimea. Aria laterală, aria totală și volumul prismei sunt:

$$A_\ell = P_b \cdot h \qquad A_t = A_\ell + 2A_b \qquad V = A_b \cdot h$$

## Diagonala paralelipipedului dreptunghic

Dacă dimensiunile sunt $a$, $b$, $c$, aplici de două ori teorema lui Pitagora:

$$d = \sqrt{a^2+b^2+c^2}$$

Pentru cubul de latură $\ell$ obții $d = \ell\sqrt3$.

## Cum se aplică la examen

Un acvariu are baza dreptunghi, cu dimensiunile $50$ cm și $30$ cm, și înălțimea $40$ cm. Volumul lui este $50\cdot30\cdot40 = 60\,000\ \text{cm}^3$, adică $60$ de litri, pentru că $1$ litru are $1000\ \text{cm}^3$.
`,
      },
      {
        key: "piramida",
        title: "Piramida regulată",
        summary: "Apotema piramidei, aria și volumul piramidei regulate.",
        minutes: 30,
        content: md`
## Elementele piramidei

Înălțimea $h$ cade în centrul bazei. Apotema piramidei $a_p$ este înălțimea unei fețe laterale, iar $a_b$ este apotema bazei. Ele formează un triunghi dreptunghic:

$$a_p^2 = h^2 + a_b^2$$

## Formule

Aria laterală, aria totală și volumul piramidei regulate:

$$A_\ell = \frac{P_b \cdot a_p}{2} \qquad A_t = A_\ell + A_b \qquad V = \frac{A_b \cdot h}{3}$$

## Cum se aplică la examen

O piramidă patrulateră regulată are latura bazei de $6$ cm și înălțimea de $4$ cm.

1. Apotema bazei este jumătate din latură: $a_b = 3$ cm.
2. Apotema piramidei: $a_p = \sqrt{16+9} = 5$ cm.
3. Aria laterală: $A_\ell = \dfrac{24\cdot5}{2} = 60\ \text{cm}^2$.
4. Volumul: $V = \dfrac{36\cdot4}{3} = 48\ \text{cm}^3$.
`,
      },
    ],
  },
  {
    title: "Funcții",
    description: "Funcția de gradul I și funcția de gradul al II-lea, cu graficele lor.",
    level: "Bacalaureat",
    lessons: [
      {
        key: "gradul1",
        title: "Funcția de gradul I",
        summary: "Panta, intersecțiile cu axele și monotonia.",
        minutes: 20,
        content: md`
## Definiție

Funcția $f:\mathbb{R}\to\mathbb{R}$, $f(x) = ax + b$, cu $a \neq 0$, se numește funcție de gradul I. Graficul ei este o dreaptă.

## Panta și monotonia

Numărul $a$ este **panta** dreptei.

- Dacă $a > 0$, funcția este strict crescătoare.
- Dacă $a < 0$, funcția este strict descrescătoare.

## Intersecțiile cu axele

- Cu axa $Oy$: punctul $(0, b)$, pentru că $f(0) = b$.
- Cu axa $Ox$: rezolvi $f(x) = 0$ și obții punctul $\left(-\dfrac{b}{a}, 0\right)$.

## Cum se aplică la examen

Dreapta care trece prin $A(1, 5)$ și $B(3, 9)$ are panta

$$a = \frac{9-5}{3-1} = 2$$

Din $f(1) = 5$ rezultă $2 + b = 5$, deci $b = 3$ și $f(x) = 2x + 3$.
`,
      },
      {
        key: "gradul2",
        title: "Funcția de gradul al II-lea",
        summary: "Discriminantul, vârful parabolei, semnul funcției și relațiile lui Viète.",
        minutes: 35,
        content: md`
## Definiție

Funcția $f:\mathbb{R}\to\mathbb{R}$, $f(x) = ax^2 + bx + c$, cu $a \neq 0$. Graficul ei este o parabolă, cu ramurile în sus pentru $a > 0$ și în jos pentru $a < 0$.

## Rădăcinile și discriminantul

$$\Delta = b^2 - 4ac \qquad x_{1,2} = \frac{-b \pm \sqrt{\Delta}}{2a}$$

- $\Delta > 0$: două rădăcini reale distincte.
- $\Delta = 0$: o rădăcină dublă; parabola atinge axa $Ox$ într-un singur punct.
- $\Delta < 0$: nicio rădăcină reală.

## Vârful parabolei

$$V\left(-\frac{b}{2a},\ -\frac{\Delta}{4a}\right)$$

Ordonata vârfului este valoarea minimă a funcției pentru $a > 0$ și valoarea maximă pentru $a < 0$.

## Relațiile lui Viète

$$x_1 + x_2 = -\frac{b}{a} \qquad x_1 \cdot x_2 = \frac{c}{a}$$

## Semnul funcției

Între rădăcini, funcția are semn contrar lui $a$. În afara rădăcinilor, are semnul lui $a$.

## Cum se aplică la examen

Află valoarea minimă a funcției $f(x) = x^2 - 4x + 7$.

1. $a = 1 > 0$, deci funcția are un minim.
2. $\Delta = 16 - 28 = -12$.
3. Minimul este $-\dfrac{\Delta}{4a} = \dfrac{12}{4} = 3$, atins în $x = -\dfrac{b}{2a} = 2$.
`,
      },
    ],
  },
  {
    title: "Analiză matematică",
    description: "Limite de funcții, derivate și studiul variației.",
    level: "Bacalaureat",
    lessons: [
      {
        key: "limite",
        title: "Limite de funcții",
        summary: "Limite la infinit, cazuri de nedeterminare și asimptote orizontale.",
        minutes: 35,
        content: md`
## Limite la infinit pentru fracții

Pentru un raport de polinoame, compari gradele. Dacă gradele sunt egale, limita este raportul coeficienților dominanți:

$$\lim_{x\to\infty}\frac{3x^2+x}{2x^2-5} = \frac32$$

- Dacă numărătorul are gradul mai mic, limita este $0$.
- Dacă numărătorul are gradul mai mare, limita este $\pm\infty$.

## Cazul de nedeterminare 0/0

Descompui în factori și simplifici:

$$\lim_{x\to2}\frac{x^2-4}{x-2} = \lim_{x\to2}(x+2) = 4$$

## Asimptota orizontală

Dacă $\lim\limits_{x\to\infty} f(x) = \ell$, cu $\ell$ număr real, dreapta $y = \ell$ este asimptotă orizontală spre $+\infty$ la graficul funcției.

## Cum se aplică la examen

Pentru $f(x) = \dfrac{2x+1}{x+3}$, limita la $+\infty$ este $2$, deci dreapta $y = 2$ este asimptotă orizontală spre $+\infty$.
`,
      },
      {
        key: "derivate",
        title: "Derivate: tabel și reguli de calcul",
        summary: "Derivatele funcțiilor uzuale, derivata produsului și a câtului.",
        minutes: 40,
        content: md`
## Tabelul derivatelor uzuale

| Funcția | Derivata |
| --- | --- |
| $c$ (constantă) | $0$ |
| $x^n$ | $n x^{n-1}$ |
| $e^x$ | $e^x$ |
| $\ln x$ | $\dfrac1x$ |
| $\sin x$ | $\cos x$ |
| $\cos x$ | $-\sin x$ |

## Reguli de derivare

$$(f+g)' = f'+g' \qquad (f\cdot g)' = f'g + fg' \qquad \left(\frac fg\right)' = \frac{f'g - fg'}{g^2}$$

## Ecuația tangentei

Tangenta la graficul funcției $f$ în punctul de abscisă $x_0$ are ecuația:

$$y - f(x_0) = f'(x_0)(x - x_0)$$

## Cum se aplică la examen

Pentru $f(x) = x e^x$, aplici regula produsului:

$$f'(x) = 1\cdot e^x + x\cdot e^x = (x+1)e^x$$

Atunci $f'(0) = 1$ și $f(0) = 0$, deci tangenta în origine este $y = x$.
`,
      },
      {
        key: "variatie",
        title: "Studiul variației cu ajutorul derivatei",
        summary: "Intervale de monotonie, puncte de extrem și demonstrarea inegalităților.",
        minutes: 40,
        content: md`
## Semnul derivatei și monotonia

- Dacă $f' > 0$ pe un interval, $f$ este strict crescătoare pe acel interval.
- Dacă $f' < 0$ pe un interval, $f$ este strict descrescătoare pe acel interval.

## Puncte de extrem

Dacă $f'(x_0) = 0$ și derivata **își schimbă semnul** în $x_0$, atunci $x_0$ este punct de extrem: minim dacă trece de la minus la plus, maxim dacă trece de la plus la minus.

## Cum se aplică la examen

Arată că $e^x \ge x + 1$ pentru orice $x$ real.

1. Consideri $g(x) = e^x - x - 1$.
2. Derivezi: $g'(x) = e^x - 1$, care se anulează în $x = 0$.
3. $g' < 0$ pentru $x < 0$ și $g' > 0$ pentru $x > 0$, deci $x = 0$ este punct de minim.
4. $g(x) \ge g(0) = 0$, adică $e^x \ge x + 1$.
`,
      },
    ],
  },
];
