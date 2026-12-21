package br.rascunho.centro;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import androidx.core.app.NotificationCompat;
import java.text.Normalizer;
import java.util.HashSet;
import java.util.Set;

/**
 * Lê as notificações do WhatsApp que já aparecem no celular (com a permissão de
 * "Acesso a notificações" que você dá nas configurações do Android).
 *
 * Só age quando a mensagem é de alguém que tem ficha em Relações e quando você ligou
 * os avisos no app. Aí mostra um aviso da Coruja: tocar abre "Responder com a Coruja"
 * já com a mensagem. Nada é respondido sozinho, nada sai do aparelho por aqui e nada
 * fica guardado: o texto vai só no toque do aviso.
 */
public class CorujaOuvinte extends NotificationListenerService {

    static final String PREFS = "coruja";
    static final String CANAL = "coruja-mensagens";
    static final String EXTRA_TEXTO = "coruja_texto";
    static final String EXTRA_DE = "coruja_de";
    private static final Set<String> APPS = new HashSet<>();

    static {
        APPS.add("com.whatsapp");
        APPS.add("com.whatsapp.w4b");
    }

    private String ultima = "";

    static String normalizar(CharSequence t) {
        if (t == null) return "";
        String s = Normalizer.normalize(t.toString(), Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        return s.toLowerCase().replaceAll("[^\\p{L}\\p{N} ]", " ").replaceAll("\\s+", " ").trim();
    }

    /** O nome de quem mandou bate com uma ficha? Nome inteiro ou primeiro nome. */
    static boolean temFicha(Set<String> nomes, String remetente) {
        String r = normalizar(remetente);
        if (r.isEmpty()) return false;
        String primeiro = r.split(" ")[0];
        for (String n : nomes) {
            if (n.equals(r) || n.split(" ")[0].equals(primeiro)) return true;
        }
        return false;
    }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null || !APPS.contains(sbn.getPackageName())) return;
        SharedPreferences prefs = getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (!prefs.getBoolean("ligado", false)) return;
        Notification n = sbn.getNotification();
        if ((n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) return;
        Bundle extras = n.extras;
        if (extras == null) return;
        if (extras.getBoolean(Notification.EXTRA_IS_GROUP_CONVERSATION, false) && !prefs.getBoolean("grupos", false)) return;
        CharSequence titulo = extras.getCharSequence(Notification.EXTRA_TITLE);
        CharSequence texto = extras.getCharSequence(Notification.EXTRA_TEXT);
        if (titulo == null || texto == null) return;
        String de = titulo.toString().replaceAll("\\s*\\(\\d+ (mensagens|messages)\\)$", "").trim();
        Set<String> nomes = prefs.getStringSet("nomes", new HashSet<>());
        if (!temFicha(nomes, de)) return;
        String chave = de + "|" + texto;
        if (chave.equals(ultima)) return;
        ultima = chave;
        avisar(de, texto.toString());
    }

    private void avisar(String de, String texto) {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel canal = new NotificationChannel(CANAL, "Sugestões da Coruja", NotificationManager.IMPORTANCE_DEFAULT);
            canal.setDescription("Avisa quando chega mensagem de alguém com ficha e oferece uma sugestão de resposta.");
            nm.createNotificationChannel(canal);
        }
        Intent abrir = new Intent(this, MainActivity.class);
        abrir.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        abrir.putExtra(EXTRA_DE, de);
        abrir.putExtra(EXTRA_TEXTO, texto);
        int id = de.hashCode();
        PendingIntent pi = PendingIntent.getActivity(this, id, abrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification aviso = new NotificationCompat.Builder(this, CANAL)
            .setSmallIcon(R.drawable.ic_coruja)
            .setContentTitle("Coruja · mensagem de " + de)
            .setContentText("Toque para ver sugestões de resposta")
            .setContentIntent(pi)
            .setAutoCancel(true)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .build();
        try {
            nm.notify(id, aviso);
        } catch (SecurityException e) {
            // sem permissão de mostrar avisos: o usuário pode ligar em Ajustes do Android
        }
    }
}
