// La typographie française : jamais un « : » ou un « ? » tout seul au début d'une ligne.
const NBSP = '\u00a0';

/** Rend insécables les espaces qui collent à une ponctuation double, à des guillemets, à un pourcentage. */
export const fr = (text) => (typeof text === 'string' ? text.replace(/ ([:;!?»%])/g, `${NBSP}$1`).replace(/« /g, `«${NBSP}`) : text);
