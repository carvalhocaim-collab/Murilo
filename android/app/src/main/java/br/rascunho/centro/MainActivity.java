package br.rascunho.centro;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.core.content.IntentCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ArquivosPlugin.class);
        registerPlugin(MensagensPlugin.class);
        registerPlugin(VozPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        abrirMensagem(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        abrirMensagem(intent);
    }

    /**
     * Um texto, print ou áudio chegou pelo menu Compartilhar do WhatsApp:
     * abre "Responder com a Coruja" com ele (o app lê ?texto= ou ?arquivo= ao abrir).
     */
    private void abrirMensagem(Intent intent) {
        if (intent == null || getBridge() == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        String tipo = intent.getType() == null ? "" : intent.getType();
        String texto = intent.getStringExtra(Intent.EXTRA_TEXT);
        Uri arquivo = IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri.class);
        // tira o conteúdo para não reabrir a mesma mensagem ao girar a tela
        intent.removeExtra(Intent.EXTRA_TEXT);
        intent.removeExtra(Intent.EXTRA_STREAM);
        if (arquivo != null && (tipo.startsWith("image/") || tipo.startsWith("audio/"))) {
            new Thread(() -> abrir("arquivo", Recebidos.copiar(this, arquivo) ? tipo : "erro")).start();
        } else if (tipo.equals("text/plain") && texto != null && !texto.trim().isEmpty()) {
            abrir("texto", texto);
        }
    }

    private void abrir(String chave, String valor) {
        String destino = Uri.parse(getBridge().getLocalUrl()).buildUpon().path("/").appendQueryParameter(chave, valor).build().toString();
        getBridge().getWebView().post(() -> getBridge().getWebView().loadUrl(destino));
    }
}
