package br.rascunho.centro;

import android.content.ContentResolver;
import android.content.Context;
import android.net.Uri;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** O print, áudio, foto ou vídeo que chegou pelo menu Compartilhar. Fica numa pasta temporária até o app pegar, uma vez só. */
final class Recebidos {

    static final long LIMITE = 16L * 1024 * 1024;
    /** Vídeo não passa inteiro pela ponte: o app lê direto do arquivo, então pode ser maior. */
    static final long LIMITE_VIDEO = 200L * 1024 * 1024;

    private Recebidos() {}

    static File pasta(Context c) {
        File p = new File(c.getCacheDir(), "recebidos");
        p.mkdirs();
        return p;
    }

    static File arquivo(Context c) {
        return new File(pasta(c), "compartilhado");
    }

    /** Só aceita arquivos entregues por outro app (content://). */
    static boolean copiar(Context c, Uri uri) {
        return copiar(c, uri, LIMITE);
    }

    static boolean copiar(Context c, Uri uri, long limite) {
        if (uri == null || !ContentResolver.SCHEME_CONTENT.equals(uri.getScheme())) return false;
        File destino = arquivo(c);
        try (InputStream entrada = c.getContentResolver().openInputStream(uri); OutputStream saida = new FileOutputStream(destino)) {
            if (entrada == null) throw new IOException("sem acesso ao arquivo");
            byte[] parte = new byte[64 * 1024];
            long total = 0;
            for (int n; (n = entrada.read(parte)) > 0; ) {
                total += n;
                if (total > limite) throw new IOException("arquivo grande demais");
                saida.write(parte, 0, n);
            }
            return total > 0;
        } catch (IOException | SecurityException e) {
            destino.delete();
            return false;
        }
    }
}
