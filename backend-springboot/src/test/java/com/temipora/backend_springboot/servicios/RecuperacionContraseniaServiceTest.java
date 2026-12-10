package com.temipora.backend_springboot.servicios;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.temipora.backend_springboot.modelo.ERol;
import com.temipora.backend_springboot.modelo.PropositoToken;
import com.temipora.backend_springboot.modelo.Rol;
import com.temipora.backend_springboot.modelo.TokenAcceso;
import com.temipora.backend_springboot.modelo.Usuario;
import com.temipora.backend_springboot.repositorios.TokenAccesoRepository;
import com.temipora.backend_springboot.repositorios.UsuarioRepository;

@ExtendWith(MockitoExtension.class)
class RecuperacionContraseniaServiceTest {

    private static final String CORREO = "ana@example.com";
    private static final String CLAVE_VIEJA = "Vieja123";
    private static final String CLAVE_NUEVA = "Nueva123";
    private static final String HASH_VIEJO = "hash-viejo";
    private static final String HASH_NUEVO = "hash-nuevo";

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private TokenAccesoRepository tokenRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private EmailPlantillaService emailPlantillaService;

    @Mock
    private EnvioEmailService envioEmailService;

    @Mock
    private AuditoriaService auditoria;

    @InjectMocks
    private RecuperacionContraseniaService service;

    @Test
    void solicitar_correoRegistrado_creaTokenYEnviaElEnlace() {
        Usuario usuario = usuario();
        usuario.setEstadoCuenta(false);
        when(usuarioRepository.findByCorreoIgnoreCase(CORREO))
            .thenReturn(Optional.of(usuario));
        when(tokenRepository
            .findFirstByUsuario_IdUsuarioAndPropositoOrderByCreadoEnDesc(
                7L, PropositoToken.RECUPERACION_CONTRASENIA))
            .thenReturn(Optional.empty());
        when(tokenRepository
            .countByUsuario_IdUsuarioAndPropositoAndCreadoEnAfter(
                eq(7L), eq(PropositoToken.RECUPERACION_CONTRASENIA), any()))
            .thenReturn(0L);
        when(tokenRepository
            .findByUsuario_IdUsuarioAndPropositoAndUsadoEnIsNull(
                7L, PropositoToken.RECUPERACION_CONTRASENIA))
            .thenReturn(List.of());
        when(tokenRepository.save(any(TokenAcceso.class)))
            .thenAnswer(inv -> {
                TokenAcceso token = inv.getArgument(0);
                token.setIdTokenAcceso(99L);
                return token;
            });
        when(emailPlantillaService.recuperacionContrasenia(
            anyString(), anyString(), anyInt())).thenReturn("<html>");

        String mensaje = service.solicitar("  " + CORREO + " ");

        assertThat(mensaje).isEqualTo(RecuperacionContraseniaService.MENSAJE_GENERICO);

        ArgumentCaptor<TokenAcceso> captor =
            ArgumentCaptor.forClass(TokenAcceso.class);
        verify(tokenRepository).save(captor.capture());
        TokenAcceso guardado = captor.getValue();
        assertThat(guardado.getProposito())
            .isEqualTo(PropositoToken.RECUPERACION_CONTRASENIA);
        assertThat(guardado.getTokenHash()).hasSize(64);
        assertThat(guardado.getExpira())
            .isAfter(LocalDateTime.now().plusMinutes(44));

        verify(envioEmailService).enviar(
            eq(usuario),
            eq("RECUPERACION_CONTRASENIA"),
            eq(99L),
            eq("TOKEN_ACCESO"),
            eq(EmailPlantillaService.ASUNTO_RECUPERACION_CONTRASENIA),
            eq("<html>"),
            anyString());
    }

    @Test
    void solicitar_correoDesconocido_respondeIgualSinEnviar() {
        when(usuarioRepository.findByCorreoIgnoreCase(CORREO))
            .thenReturn(Optional.empty());

        String mensaje = service.solicitar(CORREO);

        assertThat(mensaje).isEqualTo(RecuperacionContraseniaService.MENSAJE_GENERICO);
        verify(tokenRepository, never()).save(any(TokenAcceso.class));
        verify(envioEmailService, never()).enviar(
            any(), anyString(), any(), any(), anyString(), anyString(), anyString());
    }

    @Test
    void solicitar_dentroDelEnfriamiento_noEnviaOtroCorreo() {
        when(usuarioRepository.findByCorreoIgnoreCase(CORREO))
            .thenReturn(Optional.of(usuario()));
        when(tokenRepository
            .findFirstByUsuario_IdUsuarioAndPropositoOrderByCreadoEnDesc(
                7L, PropositoToken.RECUPERACION_CONTRASENIA))
            .thenReturn(Optional.of(token(
                PropositoToken.RECUPERACION_CONTRASENIA,
                LocalDateTime.now().plusMinutes(30),
                LocalDateTime.now().minusSeconds(10))));

        service.solicitar(CORREO);

        verify(tokenRepository, never()).save(any(TokenAcceso.class));
        verify(envioEmailService, never()).enviar(
            any(), anyString(), any(), any(), anyString(), anyString(), anyString());
    }

    @Test
    void solicitar_superaElLimitePorHora_noEnviaOtroCorreo() {
        when(usuarioRepository.findByCorreoIgnoreCase(CORREO))
            .thenReturn(Optional.of(usuario()));
        when(tokenRepository
            .findFirstByUsuario_IdUsuarioAndPropositoOrderByCreadoEnDesc(
                7L, PropositoToken.RECUPERACION_CONTRASENIA))
            .thenReturn(Optional.empty());
        when(tokenRepository
            .countByUsuario_IdUsuarioAndPropositoAndCreadoEnAfter(
                eq(7L), eq(PropositoToken.RECUPERACION_CONTRASENIA), any()))
            .thenReturn(3L);

        service.solicitar(CORREO);

        verify(tokenRepository, never()).save(any(TokenAcceso.class));
    }

    @Test
    void restablecer_tokenValido_cambiaLaClaveSinEmitirSesion() {
        Usuario usuario = usuario();
        TokenAcceso token = token(
            PropositoToken.RECUPERACION_CONTRASENIA,
            LocalDateTime.now().plusMinutes(10),
            null);
        token.setTokenHash(TokenAccesoUtil.hash("token-crudo"));
        token.setUsuario(usuario);

        when(tokenRepository.findByTokenHashForUpdate(
            TokenAccesoUtil.hash("token-crudo"))).thenReturn(Optional.of(token));
        when(passwordEncoder.matches(CLAVE_NUEVA, HASH_VIEJO)).thenReturn(false);
        when(passwordEncoder.encode(CLAVE_NUEVA)).thenReturn(HASH_NUEVO);
        when(tokenRepository
            .findByUsuario_IdUsuarioAndPropositoAndUsadoEnIsNull(
                7L, PropositoToken.RECUPERACION_CONTRASENIA))
            .thenReturn(List.of(token));
        when(emailPlantillaService.contraseniaActualizada("Ana"))
            .thenReturn("<html>actualizada</html>");

        service.restablecer("token-crudo", CLAVE_NUEVA, CLAVE_NUEVA);

        assertThat(usuario.getContrasenia()).isEqualTo(HASH_NUEVO);
        assertThat(usuario.getContraseniaActualizadaEn()).isNotNull();
        assertThat(token.getUsadoEn()).isNotNull();

        verify(envioEmailService).enviar(
            eq(usuario),
            eq("CONTRASENIA_ACTUALIZADA"),
            eq(null),
            eq(null),
            eq(EmailPlantillaService.ASUNTO_CONTRASENIA_ACTUALIZADA),
            eq("<html>actualizada</html>"),
            anyString());
        verify(auditoria).registrarActor(
            eq(AccionesAdmin.USUARIO_RECUPERAR_CONTRASENIA),
            eq("Usuario"),
            eq(7L),
            anyString(),
            eq("ana"),
            eq("CLIENTE"));
    }

    @Test
    void restablecer_tokenYaUsado_seRechaza() {
        TokenAcceso token = token(
            PropositoToken.RECUPERACION_CONTRASENIA,
            LocalDateTime.now().plusMinutes(10),
            LocalDateTime.now().minusMinutes(1));
        when(tokenRepository.findByTokenHashForUpdate(
            TokenAccesoUtil.hash("token-crudo"))).thenReturn(Optional.of(token));

        assertThatThrownBy(() -> service.restablecer(
            "token-crudo", CLAVE_NUEVA, CLAVE_NUEVA))
            .isInstanceOf(AccesoEnlaceInvalidoException.class)
            .hasMessageContaining("ya fue usado");

        verify(usuarioRepository, never()).save(any(Usuario.class));
    }

    @Test
    void restablecer_tokenDeOtraFinalidad_seRechaza() {
        TokenAcceso token = token(
            PropositoToken.SANCION,
            LocalDateTime.now().plusMinutes(10),
            null);
        when(tokenRepository.findByTokenHashForUpdate(
            TokenAccesoUtil.hash("token-crudo"))).thenReturn(Optional.of(token));

        assertThatThrownBy(() -> service.restablecer(
            "token-crudo", CLAVE_NUEVA, CLAVE_NUEVA))
            .isInstanceOf(AccesoEnlaceInvalidoException.class);
    }

    @Test
    void restablecer_tokenVencido_seRechaza() {
        TokenAcceso token = token(
            PropositoToken.RECUPERACION_CONTRASENIA,
            LocalDateTime.now().minusMinutes(1),
            null);
        when(tokenRepository.findByTokenHashForUpdate(
            TokenAccesoUtil.hash("token-crudo"))).thenReturn(Optional.of(token));

        assertThatThrownBy(() -> service.restablecer(
            "token-crudo", CLAVE_NUEVA, CLAVE_NUEVA))
            .isInstanceOf(AccesoEnlaceInvalidoException.class)
            .hasMessageContaining("venció");
    }

    private Usuario usuario() {
        Rol rol = new Rol();
        rol.setNombre(ERol.CLIENTE);
        Usuario usuario = new Usuario();
        usuario.setIdUsuario(7L);
        usuario.setNombreUsuario("ana");
        usuario.setNombreDisplay("Ana");
        usuario.setCorreo(CORREO);
        usuario.setContrasenia(HASH_VIEJO);
        usuario.setEstadoCuenta(true);
        usuario.setRol(rol);
        return usuario;
    }

    private TokenAcceso token(
            PropositoToken proposito,
            LocalDateTime expira,
            LocalDateTime usadoEn) {
        TokenAcceso token = new TokenAcceso();
        token.setProposito(proposito);
        token.setExpira(expira);
        token.setUsadoEn(usadoEn);
        return token;
    }
}
