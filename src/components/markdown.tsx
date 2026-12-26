import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { slugify } from "@/lib/search";

type Node = { value?: string; children?: Node[] };
const textOf = (node?: Node): string => node?.value ?? node?.children?.map(textOf).join("") ?? "";

/** remark-math only centers a formula when its $$ signs are on separate lines, so put them there. */
const separateDisplayMath = (text: string) => text.replace(/^[ \t]*\$\$(.+?)\$\$[ \t]*$/gm, (_, formula) => `\n$$$$\n${formula}\n$$$$\n`);

/** Shows Markdown with formulas: $x^2$ inside a line, $$x^2$$ on its own line. HTML is not allowed. */
export function Markdown({ children, small = false }: { children: string; small?: boolean }) {
  return (
    <div className={small ? "prose prose-sm" : "prose"}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          // Section ids let the study assistant link to an exact place in a lesson.
          h2: ({ node, children }) => <h2 id={small ? undefined : slugify(textOf(node as Node))}>{children}</h2>,
          table: ({ children }) => <div className="overflow-x-auto"><table>{children}</table></div>,
        }}
      >
        {separateDisplayMath(children)}
      </ReactMarkdown>
    </div>
  );
}
