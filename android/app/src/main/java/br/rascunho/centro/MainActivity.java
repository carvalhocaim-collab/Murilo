package br.rascunho.centro;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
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
     * Uma mensagem chegou pelo menu Compartilhar do WhatsApp:
     * abre "Responder com a Coruja" com ela (o app lê ?texto= ao abrir).
     */
    private void abrirMensagem(Intent intent) {
        if (intent == null || getBridge() == null) return;
        if (!Intent.ACTION_SEND.equals(intent.getAction()) || !"text/plain".equals(intent.getType())) return;
        String texto = intent.getStringExtra(Intent.EXTRA_TEXT);
        if (texto == null || texto.trim().isEmpty()) return;
        final String destino = Uri.parse(getBridge().getLocalUrl()).buildUpon().path("/").appendQueryParameter("texto", texto).build().toString();
        // tira o texto para não reabrir a mesma mensagem ao girar a tela
        intent.removeExtra(Intent.EXTRA_TEXT);
        getBridge().getWebView().post(() -> getBridge().getWebView().loadUrl(destino));
    }
}
