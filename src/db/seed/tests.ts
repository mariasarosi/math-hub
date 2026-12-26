const md = String.raw;

type SeedQuestion = {
  prompt: string;
  points: number;
  solution: string;
} & ({ kind: "choice"; options: string[]; correctOption: number } | { kind: "open" });

type SeedTest = {
  key: string;
  title: string;
  description: string;
  durationMinutes: number;
  questions: SeedQuestion[];
};

export const seedTests: SeedTest[] = [
  {
    key: "gradul1",
    title: "Funcția de gradul I",
    description: "Pantă, monotonie și intersecții cu axele.",
    durationMinutes: 20,
    questions: [
      {
        kind: "choice",
        prompt: md`Panta dreptei $y = -3x + 7$ este:`,
        points: 2,
        options: [md`$7$`, md`$-3$`, md`$3$`, md`$-\frac{7}{3}$`],
        correctOption: 1,
        solution: md`În forma $y = ax + b$, panta este $a = -3$.`,
      },
      {
        kind: "choice",
        prompt: md`Graficul funcției $f(x) = 2x - 8$ taie axa $Ox$ în punctul:`,
        points: 3,
        options: [md`$(0, -8)$`, md`$(-4, 0)$`, md`$(4, 0)$`, md`$(8, 0)$`],
        correctOption: 2,
        solution: md`$2x - 8 = 0$ dă $x = 4$, deci punctul $(4, 0)$.`,
      },
      {
        kind: "open",
        prompt: md`Determină funcția de gradul I al cărei grafic trece prin $A(0, 1)$ și $B(2, 5)$. Scrie rezolvarea.`,
        points: 5,
        solution: md`$b = f(0) = 1$, iar $2a + 1 = 5$ dă $a = 2$. Funcția este $f(x) = 2x + 1$.`,
      },
    ],
  },
  {
    key: "gradul2",
    title: "Funcția de gradul al II-lea",
    description: "Discriminant, vârful parabolei și relațiile lui Viète.",
    durationMinutes: 30,
    questions: [
      {
        kind: "choice",
        prompt: md`Discriminantul ecuației $x^2 - 5x + 6 = 0$ este:`,
        points: 2,
        options: [md`$1$`, md`$49$`, md`$-1$`, md`$25$`],
        correctOption: 0,
        solution: md`$\Delta = 25 - 24 = 1$.`,
      },
      {
        kind: "choice",
        prompt: md`Vârful parabolei $y = x^2 - 6x + 5$ este punctul:`,
        points: 3,
        options: [md`$(3, 4)$`, md`$(-3, -4)$`, md`$(6, 5)$`, md`$(3, -4)$`],
        correctOption: 3,
        solution: md`$x_V = 3$, iar $f(3) = 9 - 18 + 5 = -4$.`,
      },
      {
        kind: "open",
        prompt: md`Fie $x_1, x_2$ rădăcinile ecuației $x^2 - 4x + 1 = 0$. Calculează $x_1^2 + x_2^2$ fără să afli rădăcinile.`,
        points: 5,
        solution: md`$x_1^2 + x_2^2 = (x_1+x_2)^2 - 2x_1x_2 = 16 - 2 = 14$.`,
      },
    ],
  },
  {
    key: "derivate",
    title: "Derivate: primele calcule",
    description: "Reguli de derivare și ecuația tangentei.",
    durationMinutes: 25,
    questions: [
      {
        kind: "choice",
        prompt: md`Derivata funcției $f(x) = x^3 - 2x$ este:`,
        points: 3,
        options: [md`$3x^2$`, md`$x^2 - 2$`, md`$3x^2 - 2$`, md`$3x - 2$`],
        correctOption: 2,
        solution: md`$(x^3)' = 3x^2$ și $(2x)' = 2$.`,
      },
      {
        kind: "open",
        prompt: md`Scrie ecuația tangentei la graficul funcției $f(x) = x^2 + 1$ în punctul de abscisă $x_0 = 1$.`,
        points: 7,
        solution: md`$f(1) = 2$, $f'(x) = 2x$, $f'(1) = 2$. Tangenta: $y - 2 = 2(x - 1)$, adică $y = 2x$.`,
      },
    ],
  },
  {
    key: "algebra",
    title: "Radicali și calcul prescurtat",
    description: "Recapitulare pentru Subiectul I de la Evaluarea Națională.",
    durationMinutes: 25,
    questions: [
      {
        kind: "choice",
        prompt: md`$\sqrt{72}$ este egal cu:`,
        points: 2,
        options: [md`$6\sqrt2$`, md`$36\sqrt2$`, md`$2\sqrt6$`, md`$8\sqrt3$`],
        correctOption: 0,
        solution: md`$\sqrt{72} = \sqrt{36\cdot2} = 6\sqrt2$.`,
      },
      {
        kind: "choice",
        prompt: md`$(x-4)^2$ este egal cu:`,
        points: 3,
        options: [md`$x^2 - 16$`, md`$x^2 - 8x + 16$`, md`$x^2 + 16$`, md`$x^2 - 4x + 16$`],
        correctOption: 1,
        solution: md`$(a-b)^2 = a^2 - 2ab + b^2$, cu $a = x$ și $b = 4$.`,
      },
      {
        kind: "open",
        prompt: md`Arată că $x^2 + 2x + 5 \ge 4$ pentru orice număr real $x$.`,
        points: 5,
        solution: md`$x^2 + 2x + 5 = (x+1)^2 + 4 \ge 4$, pentru că un pătrat este cel puțin $0$.`,
      },
    ],
  },
];
