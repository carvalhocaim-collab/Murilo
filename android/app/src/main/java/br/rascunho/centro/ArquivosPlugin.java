package br.rascunho.centro;

import android.app.Activity;
import android.content.Intent;
import android.database.Cursor;
import android.provider.OpenableColumns;
import java.io.FileNotFoundException;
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

    // ---- Cópia automática: um arquivo escolhido uma vez (Google Drive, Downloads…) que o app regrava ----

    @PluginMethod
    public void escolherDestino(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType(call.getString("tipo", "application/octet-stream"));
        i.putExtra(Intent.EXTRA_TITLE, call.getString("nome", "copia.json"));
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
        startActivityForResult(call, i, "aoEscolherDestino");
    }

    @ActivityCallback
    private void aoEscolherDestino(PluginCall call, ActivityResult resultado) {
        if (call == null) return;
        Uri uri = resultado.getData() == null ? null : resultado.getData().getData();
        JSObject r = new JSObject();
        if (resultado.getResultCode() != Activity.RESULT_OK || uri == null) {
            r.put("guardado", false);
            call.resolve(r);
            return;
        }
        try {
            // guarda a permissão para regravar depois, mesmo com o app reiniciado
            getContext().getContentResolver().takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        } catch (SecurityException e) {
            // alguns lugares não deixam guardar: a cópia funciona só até reiniciar
        }
        String texto = call.getString("texto");
        if (texto != null && !gravar(uri, texto)) {
            call.reject("Não foi possível gravar a cópia nesse lugar.");
            return;
        }
        r.put("guardado", true);
        r.put("uri", uri.toString());
        r.put("nome", nomeDe(uri));
        call.resolve(r);
    }

    @PluginMethod
    public void gravarEm(PluginCall call) {
        String uri = call.getString("uri");
        String texto = call.getString("texto");
        if (uri == null || texto == null) {
            call.reject("Faltou o lugar ou o conteúdo da cópia.");
            return;
        }
        JSObject r = new JSObject();
        r.put("guardado", gravar(Uri.parse(uri), texto));
        call.resolve(r);
    }

    /** Regrava o arquivo inteiro: "wt" apaga o conteúdo antigo antes; nem todo lugar aceita, então tenta outros modos. */
    private boolean gravar(Uri uri, String texto) {
        byte[] bytes = texto.getBytes(StandardCharsets.UTF_8);
        for (String modo : new String[] { "wt", "rwt", "w" }) {
            try (OutputStream saida = getContext().getContentResolver().openOutputStream(uri, modo)) {
                if (saida == null) continue;
                saida.write(bytes);
                return true;
            } catch (FileNotFoundException | IllegalArgumentException | UnsupportedOperationException e) {
                // modo não aceito aqui: tenta o próximo
            } catch (IOException | SecurityException e) {
                return false;
            }
        }
        return false;
    }

    private String nomeDe(Uri uri) {
        try (Cursor c = getContext().getContentResolver().query(uri, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            if (c != null && c.moveToFirst()) return c.getString(0);
        } catch (Exception e) {
            // sem nome: tudo bem
        }
        return "copia";
    }
}
