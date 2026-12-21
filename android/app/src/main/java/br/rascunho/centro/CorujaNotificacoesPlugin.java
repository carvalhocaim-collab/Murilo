package br.rascunho.centro;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.provider.Settings;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONException;

/** Ponte entre o app (JavaScript) e os avisos do WhatsApp no Android. */
@CapacitorPlugin(
    name = "CorujaNotificacoes",
    permissions = { @Permission(alias = "avisos", strings = { Manifest.permission.POST_NOTIFICATIONS }) }
)
public class CorujaNotificacoesPlugin extends Plugin {

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences(CorujaOuvinte.PREFS, Context.MODE_PRIVATE);
    }

    private boolean podeLer() {
        return NotificationManagerCompat.getEnabledListenerPackages(getContext()).contains(getContext().getPackageName());
    }

    private boolean podeAvisar() {
        return Build.VERSION.SDK_INT < 33 || getPermissionState("avisos") == PermissionState.GRANTED;
    }

    @PluginMethod
    public void estado(PluginCall call) {
        JSObject r = new JSObject();
        r.put("podeLer", podeLer());
        r.put("podeAvisar", podeAvisar());
        r.put("ligado", prefs().getBoolean("ligado", false));
        r.put("grupos", prefs().getBoolean("grupos", false));
        call.resolve(r);
    }

    /** Abre a tela do Android "Acesso a notificações", onde você permite ou tira a permissão. */
    @PluginMethod
    public void abrirPermissao(PluginCall call) {
        Intent i = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }

    @PluginMethod
    public void ligar(PluginCall call) {
        boolean ligado = Boolean.TRUE.equals(call.getBoolean("ligado", false));
        boolean grupos = Boolean.TRUE.equals(call.getBoolean("grupos", prefs().getBoolean("grupos", false)));
        prefs().edit().putBoolean("ligado", ligado).putBoolean("grupos", grupos).apply();
        if (ligado && !podeAvisar()) {
            requestPermissionForAlias("avisos", call, "depoisDaPermissao");
            return;
        }
        estado(call);
    }

    @PermissionCallback
    private void depoisDaPermissao(PluginCall call) {
        estado(call);
    }

    /** Os nomes das fichas, para saber de quem avisar. Só os nomes, nada mais. */
    @PluginMethod
    public void definirPessoas(PluginCall call) {
        JSArray lista = call.getArray("nomes", new JSArray());
        Set<String> nomes = new HashSet<>();
        try {
            for (int i = 0; i < lista.length(); i++) {
                String n = CorujaOuvinte.normalizar(lista.getString(i));
                if (!n.isEmpty()) nomes.add(n);
            }
        } catch (JSONException e) {
            call.reject("Lista de nomes inválida");
            return;
        }
        prefs().edit().putStringSet("nomes", nomes).apply();
        call.resolve();
    }
}
