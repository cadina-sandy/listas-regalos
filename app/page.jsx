'use client';
import { useEffect } from 'react';
export default function Home() {
 useEffect(() => { import('../app.js').catch(() => { document.getElementById('app').innerHTML='<p class="notice">No pudimos cargar la aplicación. Recarga la página para intentarlo otra vez.</p>'; }); }, []);
 return <><header className="header"><a href="#" className="brand">Lista de deseo<span>Un cumpleaños, muchas ideas.</span></a><nav id="account" aria-label="Mi cuenta" /></header><main id="app"><p className="notice" role="status">Preparando tus deseos…</p></main><footer>Hecho para celebrar a tu manera. <em className="footer-credit">hecho por Sandy Cadín Azócar</em><a href="#privacidad">Privacidad y seguridad</a></footer><dialog id="modal" aria-label="Opciones de la lista"/><div id="toast" role="status" aria-live="polite"/></>;
}
