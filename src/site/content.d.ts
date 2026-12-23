declare module '*.md' {
  /** The page as written, and the same page split at its code blocks so those can have copy buttons. */
  const page: { markdown: string; blocks: ({ html: string } | { code: string; label: string })[]; headings: { id: string; text: string }[] }
  export default page
}
