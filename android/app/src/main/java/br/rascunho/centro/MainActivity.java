package br.rascunho.centro;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(CorujaNotificacoesPlugin.class);
        registerPlugin(ArquivosPlugin.class);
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
     * Uma mensagem chegou por um aviso da Coruja ou pelo menu Compartilhar do WhatsApp:
     * abre "Responder com a Coruja" com ela (o app lê ?texto= e ?de= ao abrir).
     */
    private void abrirMensagem(Intent intent) {
        if (intent == null || getBridge() == null) return;
        String texto = intent.getStringExtra(CorujaOuvinte.EXTRA_TEXTO);
        String de = intent.getStringExtra(CorujaOuvinte.EXTRA_DE);
        if (texto == null && Intent.ACTION_SEND.equals(intent.getAction()) && "text/plain".equals(intent.getType())) {
            texto = intent.getStringExtra(Intent.EXTRA_TEXT);
        }
        if (texto == null || texto.trim().isEmpty()) return;
        Uri.Builder url = Uri.parse(getBridge().getLocalUrl()).buildUpon().path("/").appendQueryParameter("texto", texto);
        if (de != null) url.appendQueryParameter("de", de);
        final String destino = url.build().toString();
        // tira os extras para não reabrir a mesma mensagem ao girar a tela
        intent.removeExtra(CorujaOuvinte.EXTRA_TEXTO);
        intent.removeExtra(Intent.EXTRA_TEXT);
        getBridge().getWebView().post(() -> getBridge().getWebView().loadUrl(destino));
    }
}
