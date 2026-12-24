import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/cinzel/latin-600.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/source-serif-4/latin-400.css';
import '@fontsource/source-serif-4/latin-600.css';
import './estilos.css';
import { App } from './App';
import { ProvedorEstado } from './dados/estado';
import { iniciarCopiaAutomatica } from './dados/backup';
import { iniciarSincronia } from './dados/sincronia';
import { receberCompartilhado } from './dados/compartilhado';
import { iniciarAvisos } from './dados/avisosNativo';

iniciarCopiaAutomatica();
iniciarSincronia();
receberCompartilhado();
iniciarAvisos();

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <ProvedorEstado>
      <App />
    </ProvedorEstado>
  </StrictMode>,
);
