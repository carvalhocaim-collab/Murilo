package br.rascunho.centro

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.util.Locale

/**
 * Lê textos com a voz do próprio celular (o WebView do Android não tem speechSynthesis).
 * Todo o estado é usado só na thread principal.
 */
@CapacitorPlugin(name = "Voz")
class VozPlugin : Plugin() {

    private class Leitura(val id: Int, val call: PluginCall, val total: Int)

    private val principal = Handler(Looper.getMainLooper())
    private var motor: TextToSpeech? = null
    private var pronto = false
    private val espera = mutableListOf<(TextToSpeech?) -> Unit>()
    private var leitura: Leitura? = null
    private var contador = 0

    private val fala = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_MEDIA)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
        .build()

    /** A música para enquanto a voz lê, e a voz para quando chega uma ligação. */
    private val foco = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
        .setAudioAttributes(fala)
        .setOnAudioFocusChangeListener({ mudanca ->
            // O toque de uma notificação (LOSS_TRANSIENT_CAN_DUCK) não interrompe a leitura.
            if (mudanca == AudioManager.AUDIOFOCUS_LOSS || mudanca == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) interromper()
        }, principal)
        .build()

    /** As vozes instaladas e, das línguas pedidas, quais o celular consegue falar. */
    @PluginMethod
    fun listar(call: PluginCall) {
        val linguas = call.getArray("linguas", JSArray())!!.toList<String>()
        comMotor { t ->
            val vozes = JSArray()
            val instaladas = t?.voices.orEmpty().filter { TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED !in it.features.orEmpty() }
            for (v in instaladas) {
                vozes.put(JSObject().put("nome", v.name).put("lang", v.locale.toLanguageTag()).put("rede", v.isNetworkConnectionRequired))
            }
            val faladas = JSArray()
            for (l in linguas) {
                if (t != null && t.isLanguageAvailable(Locale.forLanguageTag(l)) >= TextToSpeech.LANG_AVAILABLE) faladas.put(l)
            }
            call.resolve(JSObject().put("vozes", vozes).put("linguas", faladas))
        }
    }

    /** Lê os itens em ordem. A fila inteira vai para o Android, então a leitura não depende da tela. */
    @PluginMethod
    fun falar(call: PluginCall) {
        val itens = call.getArray("itens", JSArray())!!.toList<String>()
        val lang = call.getString("lang")
        if (itens.isEmpty() || lang == null) return call.reject("Faltou o texto ou a língua.")
        principal.post {
            interromper()
            val nova = Leitura(++contador, call, itens.size)
            leitura = nova
            comMotor { t -> if (leitura === nova) comecar(t, nova, itens, lang) }
        }
    }

    @PluginMethod
    fun parar(call: PluginCall) {
        principal.post {
            interromper()
            call.resolve()
        }
    }

    /** Abre a tela do Android onde se baixam vozes. */
    @PluginMethod
    fun instalar(call: PluginCall) {
        val telas = listOf(Intent("com.android.settings.TTS_SETTINGS"), Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA))
        for (tela in telas) {
            try {
                activity.startActivity(tela)
                return call.resolve()
            } catch (_: ActivityNotFoundException) {
                // este celular não tem esta tela: tenta a outra
            } catch (_: SecurityException) {
            }
        }
        call.reject("Não foi possível abrir as configurações de voz.")
    }

    private fun comecar(t: TextToSpeech?, l: Leitura, itens: List<String>, lang: String) {
        if (t == null) return falhou("Este celular não tem um leitor de texto ligado.")
        // Escolher a língua primeiro também desfaz a voz da leitura anterior.
        if (t.setLanguage(Locale.forLanguageTag(lang)) < TextToSpeech.LANG_AVAILABLE) return falhou("Falta a voz desta língua.")
        l.call.getString("voz")?.let { nome -> t.voices?.find { it.name == nome }?.let { t.voice = it } }
        t.setSpeechRate(l.call.getFloat("taxa", 1f)!!)
        t.setAudioAttributes(fala)
        audio().requestAudioFocus(foco)
        itens.forEachIndexed { i, texto ->
            val fila = if (i == 0) TextToSpeech.QUEUE_FLUSH else TextToSpeech.QUEUE_ADD
            if (t.speak(texto, fila, null, "${l.id}:$i") != TextToSpeech.SUCCESS) {
                desligar()
                return falhou("O leitor de texto do celular não respondeu.")
            }
        }
    }

    private val ouvinte = object : UtteranceProgressListener() {
        override fun onStart(id: String) = naLeitura(id) { l, i ->
            notifyListeners("trecho", JSObject().put("leitura", l.call.getInt("leitura")).put("i", i))
        }

        override fun onDone(id: String) = naLeitura(id) { l, i -> if (i == l.total - 1) encerrar("terminou") }

        override fun onStop(id: String, interrupted: Boolean) = naLeitura(id) { _, _ -> interromper() }

        @Deprecated("O Android ainda exige este método")
        override fun onError(id: String) = naLeitura(id) { _, _ -> falhou("Não foi possível ler em voz alta.") }

        override fun onError(id: String, errorCode: Int) = naLeitura(id) { _, _ -> falhou("Não foi possível ler em voz alta ($errorCode).") }
    }

    /** Leva o aviso do Android para a thread principal e ignora o que é de uma leitura antiga. */
    private fun naLeitura(id: String, acao: (Leitura, Int) -> Unit) {
        val (numero, i) = id.split(":").map { it.toInt() }
        principal.post { leitura?.let { if (it.id == numero) acao(it, i) } }
    }

    private fun interromper() {
        if (leitura == null) return
        encerrar("parou")
        motor?.stop()
    }

    private fun encerrar(fim: String) {
        val l = leitura ?: return
        leitura = null
        audio().abandonAudioFocusRequest(foco)
        l.call.resolve(JSObject().put("fim", fim))
    }

    private fun falhou(mensagem: String) {
        val l = leitura ?: return
        leitura = null
        motor?.stop()
        audio().abandonAudioFocusRequest(foco)
        l.call.reject(mensagem)
    }

    /** Liga o leitor do Android na primeira vez. Entrega null se o celular não tiver um. */
    private fun comMotor(acao: (TextToSpeech?) -> Unit) {
        principal.post {
            if (pronto) return@post acao(motor)
            espera.add(acao)
            if (motor == null) motor = TextToSpeech(context) { estado -> principal.post { aoLigar(estado) } }
        }
    }

    private fun aoLigar(estado: Int) {
        if (estado == TextToSpeech.SUCCESS && motor != null) {
            pronto = true
            motor?.setOnUtteranceProgressListener(ouvinte)
        } else {
            desligar()
        }
        val fila = espera.toList()
        espera.clear()
        fila.forEach { it(motor) }
    }

    private fun desligar() {
        motor?.shutdown()
        motor = null
        pronto = false
    }

    private fun audio() = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager

    override fun handleOnDestroy() {
        interromper()
        desligar()
        super.handleOnDestroy()
    }
}
