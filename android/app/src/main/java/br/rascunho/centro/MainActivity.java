package br.rascunho.centro;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.core.content.IntentCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.PluginHandle;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ArquivosPlugin.class);
        registerPlugin(MensagensPlugin.class);
        registerPlugin(VozPlugin.class);
        registerPlugin(PontePlugin.class);
        registerPlugin(TravaPlugin.class);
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
        if (arquivo != null && (tipo.startsWith("image/") || tipo.startsWith("audio/") || tipo.startsWith("video/"))) {
            long limite = tipo.startsWith("video/") ? Recebidos.LIMITE_VIDEO : Recebidos.LIMITE;
            new Thread(() -> abrir("arquivo", Recebidos.copiar(this, arquivo, limite) ? tipo : "erro")).start();
        } else if (tipo.equals("text/plain") && texto != null && !texto.trim().isEmpty()) {
            if (!respostaDoClaude(texto)) abrir("texto", texto);
        }
    }

    /** Se o app espera uma resposta do Claude, o texto compartilhado é ela, e a tela não recarrega. */
    private boolean respostaDoClaude(String texto) {
        PluginHandle ponte = getBridge().getPlugin("Ponte");
        return ponte != null && ponte.getInstance() instanceof PontePlugin p && p.receber(texto);
    }

    private void abrir(String chave, String valor) {
        String destino = Uri.parse(getBridge().getLocalUrl()).buildUpon().path("/").appendQueryParameter(chave, valor).build().toString();
        getBridge().getWebView().post(() -> getBridge().getWebView().loadUrl(destino));
    }
}
