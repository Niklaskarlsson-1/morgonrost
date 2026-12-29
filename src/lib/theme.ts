export const THEME_KEY = 'morgonrost-tema';

/** Körs innan sidan ritas, så att den som har valt läge själv inte ser fel färger blinka förbi. */
export const THEME_SCRIPT = `try{const t=localStorage.getItem('${THEME_KEY}');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch{}`;
