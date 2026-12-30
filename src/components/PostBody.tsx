import 'katex/dist/katex.min.css'
import Markdown from 'react-markdown'
import { Link } from 'react-router'
import rehypeKatex from 'rehype-katex'
import remarkBreaks from 'remark-breaks'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import { normalizeMath } from '../lib/obsidian.ts'
import remarkObsidian from '../lib/remarkObsidian.ts'

// Loaded only on post pages, because the math code is large.
export default function PostBody({ children }: { children: string }) {
  return (
    <Markdown
      remarkPlugins={[
        remarkGfm,
        [remarkMath, { singleDollarTextMath: false }],
        remarkObsidian,
        remarkBreaks,
      ]}
      rehypePlugins={[rehypeKatex]}
      components={{
        // Links to other pages on the site skip the full page reload.
        a: ({ node: _, href = '', ...props }) =>
          /^\/(?!\/)[^.]*$/.test(href) ? (
            <Link to={href} {...props} />
          ) : (
            <a href={href} {...props} />
          ),
      }}
    >
      {normalizeMath(children)}
    </Markdown>
  )
}
