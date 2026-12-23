// Everything about the site that depends on where it is published. Check these before launch.
export default {
  /** Public address, no trailing slash. Canonical links, the sitemap and agent prompts are built from it. */
  url: 'https://undimmed.dev',
  // TODO: set to 'https://github.com/mann-ptl/undimmed', and add the same link as `repository` in package.json.
  /** Repository address, for example 'https://github.com/you/undimmed'. Links appear once it is set. */
  repo: '',
  /** Public contact email. The contact page appears once this or `repo` is set. */
  email: '',
}
