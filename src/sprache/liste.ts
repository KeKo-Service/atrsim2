/** Aufzählung mit Spiegelstrichen, für die Textbausteine der Prompts */
export const liste = (eintraege: string[], einzug = '') => eintraege.map((e) => `${einzug}- ${e}`).join('\n')
