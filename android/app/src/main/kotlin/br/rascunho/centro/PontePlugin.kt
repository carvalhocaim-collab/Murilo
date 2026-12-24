package br.rascunho.centro

import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.PersistableBundle
import android.util.Base64
import androidx.core.content.FileProvider
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.io.File
import java.io.IOException

/**
 * Leva a pergunta pronta para o app do Claude e traz a resposta que você copiou ou compartilhou.
 * O app não entra na sua conta do Claude: quem envia e quem copia é você.
 */
@CapacitorPlugin(name = "Ponte")
class PontePlugin : Plugin() {

    @Volatile
    private var esperando = false

    @PluginMethod
    fun abrir(call: PluginCall) {
        val texto = call.getString("texto") ?: return call.reject("Faltou a pergunta.")
        // Se o Claude abrir sem a pergunta, ela já está copiada para colar.
        guardarCopia(texto)
        val envio = Intent(Intent.ACTION_SEND).setPackage(CLAUDE).setType("text/plain").putExtra(Intent.EXTRA_TEXT, texto)
        try {
            call.getString("imagem")?.let { anexar(envio, it) }
        } catch (e: IOException) {
            return call.reject("Não foi possível preparar o print.", e)
        }
        // No modo anônimo o Claude abre sem a pergunta (já copiada): você liga o chat anônimo e cola.
        val anonimo = call.getBoolean("anonimo", false) == true
        val abriu = (!anonimo && tentar(envio)) ||
            tentar(context.packageManager.getLaunchIntentForPackage(CLAUDE)) ||
            tentar(Intent(Intent.ACTION_VIEW, Uri.parse("https://claude.ai/new")))
        if (!abriu) return call.reject("Não foi possível abrir o Claude.")
        esperando = call.getBoolean("esperar", false) == true
        call.resolve()
    }

    @PluginMethod
    fun copiar(call: PluginCall) {
        guardarCopia(call.getString("texto") ?: return call.reject("Faltou o texto."))
        call.resolve()
    }

    /** Só é chamado quando você toca em "Colar a resposta". */
    @PluginMethod
    fun colar(call: PluginCall) {
        val copia = area().primaryClip
        val texto = if (copia != null && copia.itemCount > 0) copia.getItemAt(0).coerceToText(context).toString() else ""
        call.resolve(JSObject().put("texto", texto))
    }

    @PluginMethod
    fun encerrar(call: PluginCall) {
        esperando = false
        call.resolve()
    }

    /** Um texto chegou pelo Compartilhar. Devolve true se era a resposta esperada. */
    fun receber(texto: String): Boolean {
        if (!esperando) return false
        notifyListeners("resposta", JSObject().put("texto", texto))
        return true
    }

    private fun anexar(envio: Intent, base64: String) {
        val print = File(File(context.cacheDir, "enviados").apply { mkdirs() }, "print.jpg")
        print.writeBytes(Base64.decode(base64, Base64.DEFAULT))
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", print)
        envio.setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        envio.clipData = ClipData.newRawUri("print", uri)
    }

    private fun tentar(intent: Intent?): Boolean {
        if (intent == null) return false
        return try {
            context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            true
        } catch (_: ActivityNotFoundException) {
            false
        } catch (_: SecurityException) {
            false
        }
    }

    /** A pergunta pode levar a ficha de alguém: o Android não mostra a prévia dela na tela. */
    private fun guardarCopia(texto: String) {
        val copia = ClipData.newPlainText("Pergunta para o Claude", texto)
        copia.description.extras = PersistableBundle().apply { putBoolean(SENSIVEL, true) }
        area().setPrimaryClip(copia)
    }

    private fun area() = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager

    private companion object {
        const val CLAUDE = "com.anthropic.claude"
        /** ClipDescription.EXTRA_IS_SENSITIVE, que só tem nome a partir do Android 13. */
        const val SENSIVEL = "android.content.extra.IS_SENSITIVE"
    }
}
