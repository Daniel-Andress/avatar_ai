/**
 * Where the project lives. A link to either stays hidden while it is empty (useful in a fork).
 */
export const SITE = {
  /** npm package name, as in `npm install avatar-ai`. */
  packageName: 'avatar-ai',
  /** GitHub repository. */
  repoUrl: 'https://github.com/Daniel-Andress/avatar_ai',
  /** The published website (GitHub Pages). */
  siteUrl: 'https://daniel-andress.github.io/avatar_ai/',
  /** Optional business e-mail: once set, the home page offers it next to the request form. */
  contactEmail: ''
}

/** The form where a company asks for a character of its own (.github/ISSUE_TEMPLATE/custom-character.yml). */
export const CUSTOM_REQUEST_URL = SITE.repoUrl ? `${SITE.repoUrl}/issues/new?template=custom-character.yml` : ''
