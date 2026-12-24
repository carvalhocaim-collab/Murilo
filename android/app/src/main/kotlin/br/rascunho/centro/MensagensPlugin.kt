package br.rascunho.centro

import android.os.Build
import android.util.Base64
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.google.mlkit.genai.common.DownloadStatus
import com.google.mlkit.genai.common.FeatureStatus
import com.google.mlkit.genai.common.audio.AudioSource
import com.google.mlkit.genai.speechrecognition.SpeechRecognition
import com.google.mlkit.genai.speechrecognition.SpeechRecognizer
import com.google.mlkit.genai.speechrecognition.SpeechRecognizerOptions
import com.google.mlkit.genai.speechrecognition.SpeechRecognizerResponse
import com.google.mlkit.genai.speechrecognition.speechRecognizerOptions
import com.google.mlkit.genai.speechrecognition.speechRecognizerRequest
import java.io.File
import java.util.Locale
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeout

/**
 * Prints e áudios que você manda para a Coruja: entrega ao app o arquivo compartilhado e
 * transforma áudio em texto no próprio celular (ML Kit). O áudio não sai do aparelho.
 */
@CapacitorPlugin(name = "Mensagens")
class MensagensPlugin : Plugin() {

    private val escopo = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    /** O arquivo que chegou pelo Compartilhar. É apagado depois de lido. */
    @PluginMethod
    fun pegarArquivo(call: PluginCall) {
        escopo.launch {
            val arquivo = Recebidos.arquivo(context)
            val r = JSObject()
            var grande = false
            try {
                if (arquivo.exists()) {
                    // arquivo grande (vídeo) não passa pela ponte: o app lê direto dele e depois chama soltarArquivo
                    grande = arquivo.length() > LIMITE_PONTE
                    if (grande) r.put("caminho", arquivo.absolutePath)
                    else r.put("dados", Base64.encodeToString(arquivo.readBytes(), Base64.NO_WRAP))
                }
                call.resolve(r)
            } catch (e: Exception) {
                grande = false
                call.reject("Não foi possível abrir o arquivo.", e)
            } finally {
                if (!grande) arquivo.delete()
            }
        }
    }

    @PluginMethod
    fun soltarArquivo(call: PluginCall) {
        Recebidos.arquivo(context).delete()
        call.resolve()
    }

    @PluginMethod
    fun transcrever(call: PluginCall) {
        val dados = call.getString("dados")
        // O reconhecedor escolhe o decodificador pela extensão.
        val extensao = call.getString("extensao")?.takeIf { it in EXTENSOES } ?: "ogg"
        if (dados == null) return call.reject("Faltou o áudio.")
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return call.reject("Android antigo demais.", "indisponivel")
        escopo.launch {
            val audio = File.createTempFile("audio", ".$extensao", Recebidos.pasta(context))
            var reconhecedor: SpeechRecognizer? = null
            try {
                audio.writeBytes(Base64.decode(dados, Base64.DEFAULT))
                val r = SpeechRecognition.getClient(
                    speechRecognizerOptions {
                        locale = Locale.forLanguageTag("pt-BR")
                        preferredMode = SpeechRecognizerOptions.Mode.MODE_BASIC
                    }
                )
                reconhecedor = r
                val texto = withTimeout(LIMITE_MS) {
                    if (preparar(r)) ouvir(r, audio) else null
                }
                if (texto == null) call.reject("Sem reconhecimento de voz neste celular.", "indisponivel")
                else call.resolve(JSObject().put("texto", texto))
            } catch (e: TimeoutCancellationException) {
                call.reject("Demorou demais.", "demorou")
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                call.reject("Não foi possível entender o áudio.", "falhou", e)
            } finally {
                reconhecedor?.close()
                audio.delete()
            }
        }
    }

    /** Baixa o português na primeira vez, se faltar. */
    private suspend fun preparar(r: SpeechRecognizer): Boolean {
        val estado = r.checkStatus()
        if (estado == FeatureStatus.AVAILABLE) return true
        if (estado == FeatureStatus.UNAVAILABLE) return false
        notifyListeners("baixando", JSObject())
        var pronto = false
        r.download().collect { if (it is DownloadStatus.DownloadCompleted) pronto = true }
        return pronto
    }

    private suspend fun ouvir(r: SpeechRecognizer, audio: File): String {
        val fonte = AudioSource.fromFile(audio)
        val partes = mutableListOf<String>()
        try {
            r.startRecognition(speechRecognizerRequest { audioSource = fonte }).collect {
                when (it) {
                    is SpeechRecognizerResponse.FinalTextResponse -> partes.add(it.text.trim())
                    is SpeechRecognizerResponse.ErrorResponse -> throw IllegalStateException(it.toString())
                    else -> {}
                }
            }
        } finally {
            fonte.close()
        }
        return partes.filter { it.isNotEmpty() }.joinToString(" ")
    }

    override fun handleOnDestroy() {
        escopo.cancel()
        super.handleOnDestroy()
    }

    private companion object {
        const val LIMITE_MS = 5 * 60_000L
        val EXTENSOES = setOf("ogg", "mp3", "wav", "flac", "m4a")
        /** Acima disso, o arquivo vai pelo caminho, não em base64. */
        const val LIMITE_PONTE = 8L * 1024 * 1024
    }
}
