import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";

/**
 * Renders project write-ups. Raw HTML is not rendered (react-markdown's default), so CMS text
 * can't inject scripts. remark-breaks keeps single line breaks, so older plain-text entries look
 * the same as before.
 */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          a: ({ href, children }) => (
            <a href={href} {...(href?.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
              {children}
            </a>
          ),
          // Keep the page's single <h1>: demote any "# Heading" in the write-up.
          h1: ({ children }) => <h2>{children}</h2>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
