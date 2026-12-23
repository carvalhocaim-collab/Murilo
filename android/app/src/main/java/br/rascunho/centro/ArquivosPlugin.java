package br.rascunho.centro;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Guarda um arquivo onde a pessoa escolher (Downloads, Google Drive…). O WebView não baixa arquivos sozinho. */
@CapacitorPlugin(name = "Arquivos")
public class ArquivosPlugin extends Plugin {

    @PluginMethod
    public void guardar(PluginCall call) {
        String nome = call.getString("nome");
        if (nome == null || call.getString("texto") == null) {
            call.reject("Faltou o nome ou o conteúdo do arquivo.");
            return;
        }
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType(call.getString("tipo", "application/octet-stream"));
        i.putExtra(Intent.EXTRA_TITLE, nome);
        startActivityForResult(call, i, "aoEscolher");
    }

    @ActivityCallback
    private void aoEscolher(PluginCall call, ActivityResult resultado) {
        if (call == null) return;
        Uri uri = resultado.getData() == null ? null : resultado.getData().getData();
        JSObject r = new JSObject();
        if (resultado.getResultCode() != Activity.RESULT_OK || uri == null) {
            r.put("guardado", false);
            call.resolve(r);
            return;
        }
        try (OutputStream saida = getContext().getContentResolver().openOutputStream(uri)) {
            if (saida == null) throw new IOException("sem acesso ao arquivo");
            saida.write(call.getString("texto", "").getBytes(StandardCharsets.UTF_8));
        } catch (IOException | SecurityException e) {
            call.reject("Não foi possível gravar o arquivo.", e);
            return;
        }
        r.put("guardado", true);
        call.resolve(r);
    }
}
