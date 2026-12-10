package com.temipora.backend_springboot.controladores;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.temipora.backend_springboot.config.JwtUtils;
import com.temipora.backend_springboot.config.SecurityConfig;
import com.temipora.backend_springboot.servicios.AccesoEnlaceInvalidoException;
import com.temipora.backend_springboot.servicios.RecuperacionContraseniaService;
import com.temipora.backend_springboot.servicios.UsuarioService;

@WebMvcTest(controllers = RecuperacionContraseniaController.class)
@Import({ SecurityConfig.class, JwtUtils.class })
@TestPropertySource(properties = {
        "jwt.secret=dGVtaXBvcmEtand0LXRlc3Qtc2VjcmV0LTMyYnl0ZXMtb2sh",
        "jwt.time.expiration=3600000"
})
class RecuperacionContraseniaControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private RecuperacionContraseniaService recuperacionService;

    @MockitoBean
    private UsuarioService usuarioService;

    @MockitoBean
    private UserDetailsService userDetailsService;

    @Test
    void solicitar_sinToken_esPublicoYDevuelveElMensajeGenerico()
            throws Exception {
        when(recuperacionService.solicitar("ana@example.com"))
            .thenReturn(RecuperacionContraseniaService.MENSAJE_GENERICO);

        mockMvc.perform(post("/api/auth/recuperar-contrasenia")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"correo":"ana@example.com"}
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.message").value(
                RecuperacionContraseniaService.MENSAJE_GENERICO));
    }

    @Test
    void solicitar_correoInvalido_devuelve400() throws Exception {
        mockMvc.perform(post("/api/auth/recuperar-contrasenia")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"correo":"no-es-un-correo"}
                    """))
            .andExpect(status().isBadRequest());
    }

    @Test
    void confirmar_tokenInvalido_devuelve400ConElMensaje()
            throws Exception {
        doThrow(new AccesoEnlaceInvalidoException(
                "Este enlace ya fue usado. Solicitá uno nuevo."))
            .when(recuperacionService)
            .restablecer(anyString(), anyString(), anyString());

        mockMvc.perform(post(
                "/api/auth/recuperar-contrasenia/confirmar")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "token":"token",
                      "contraseniaNueva":"Nueva123",
                      "confirmarContrasenia":"Nueva123"
                    }
                    """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.message").value(
                "Este enlace ya fue usado. Solicitá uno nuevo."));
    }
}
