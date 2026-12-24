// Agenda os avisos das Relações no Android. No navegador não há como avisar com o app fechado.
import { LocalNotifications } from '@capacitor/local-notifications';
import { carregarPessoas } from './db';
import { lerAjustesAvisos, planejarAvisos, type AjustesAvisos } from './avisos';
import { noAndroid } from './nativo';
import { relacoesEscondidas } from './esconder';
import type { Pessoa } from './relacoes';

const CANAL = 'relacoes';

export async function permissaoAvisos(pedir = false): Promise<boolean> {
  if (!noAndroid()) return false;
  try {
    let st = await LocalNotifications.checkPermissions();
    if (st.display !== 'granted' && pedir) st = await LocalNotifications.requestPermissions();
    return st.display === 'granted';
  } catch {
    return false;
  }
}

let fila: Promise<void> = Promise.resolve();

/** Apaga os avisos agendados e agenda de novo os próximos 7 dias. Chamado ao abrir o app e ao mudar uma ficha. */
export function reagendarAvisos(pessoas?: Pessoa[], ajustes: AjustesAvisos = lerAjustesAvisos()) {
  if (!noAndroid()) return Promise.resolve();
  fila = fila.then(async () => {
    try {
      const pend = await LocalNotifications.getPending();
      const nossos = pend.notifications.filter((n) => n.id >= 1000 && n.id < 2000);
      if (nossos.length) await LocalNotifications.cancel({ notifications: nossos.map((n) => ({ id: n.id })) });
      if (!ajustes.ligado || relacoesEscondidas() || !(await permissaoAvisos())) return;
      await LocalNotifications.createChannel({
        id: CANAL, name: 'Relações', description: 'Bom horário para falar e lembretes de perguntar',
        importance: 3, visibility: 0,
      });
      const plano = planejarAvisos(pessoas ?? (await carregarPessoas()), ajustes);
      if (!plano.length) return;
      await LocalNotifications.schedule({
        notifications: plano.map((a) => ({
          id: a.id, title: a.titulo, body: a.texto, channelId: CANAL, smallIcon: 'ic_stat_relacoes',
          schedule: { at: a.em, allowWhileIdle: false },
          extra: { pessoaId: a.pessoaId },
        })),
      });
    } catch {
      // aviso é ajuda, não pode travar o app
    }
  });
  return fila;
}

let agendado: ReturnType<typeof setTimeout> | undefined;
/** Depois de salvar uma ficha: espera um pouco para juntar várias mudanças num só reagendamento. */
export function reagendarDepois() {
  if (!noAndroid()) return;
  clearTimeout(agendado);
  agendado = setTimeout(() => { reagendarAvisos(); }, 1500);
}

/** Ao abrir o app: tocar num aviso leva à ficha da pessoa. */
export function iniciarAvisos() {
  if (!noAndroid()) return;
  LocalNotifications.addListener('localNotificationActionPerformed', (e) => {
    const id = e.notification.extra?.pessoaId;
    location.hash = id ? `#/pessoa/${id}` : '#/relacoes';
  }).catch(() => {});
  reagendarAvisos();
}
