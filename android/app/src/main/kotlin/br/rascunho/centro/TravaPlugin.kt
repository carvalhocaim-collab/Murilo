package br.rascunho.centro

import androidx.biometric.BiometricManager
import androidx.biometric.BiometricManager.Authenticators.BIOMETRIC_WEAK
import androidx.biometric.BiometricManager.Authenticators.DEVICE_CREDENTIAL
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

/**
 * Trava das Relações: usa o próprio bloqueio do celular (digital, rosto, PIN, padrão ou senha).
 * O app não guarda senha nenhuma, então não há senha do app para esquecer.
 */
@CapacitorPlugin(name = "Trava")
class TravaPlugin : Plugin() {

    private val autenticadores = BIOMETRIC_WEAK or DEVICE_CREDENTIAL

    @PluginMethod
    fun disponivel(call: PluginCall) {
        val r = BiometricManager.from(context).canAuthenticate(autenticadores)
        call.resolve(JSObject().put("disponivel", r == BiometricManager.BIOMETRIC_SUCCESS).put("semBloqueio", r == BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED))
    }

    @PluginMethod
    fun destravar(call: PluginCall) {
        val atividade = activity as? FragmentActivity ?: return call.reject("Tela indisponível.")
        atividade.runOnUiThread {
            val prompt = BiometricPrompt(atividade, ContextCompat.getMainExecutor(context), object : BiometricPrompt.AuthenticationCallback() {
                override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                    call.resolve(JSObject().put("ok", true))
                }
                override fun onAuthenticationError(codigo: Int, mensagem: CharSequence) {
                    call.resolve(JSObject().put("ok", false).put("erro", mensagem.toString()))
                }
                // uma digital errada não encerra: o próprio aviso deixa tentar de novo
            })
            val info = BiometricPrompt.PromptInfo.Builder()
                .setTitle(call.getString("titulo") ?: "Abrir Relações")
                .setSubtitle("Use a digital ou o bloqueio do celular")
                .setAllowedAuthenticators(autenticadores)
                .build()
            try {
                prompt.authenticate(info)
            } catch (e: Exception) {
                call.resolve(JSObject().put("ok", false).put("erro", e.message ?: "não deu para destravar"))
            }
        }
    }
}
