package com.temipora.backend_springboot.servicios;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.temipora.backend_springboot.modelo.PropositoToken;
import com.temipora.backend_springboot.modelo.TokenAcceso;
import com.temipora.backend_springboot.modelo.Usuario;
import com.temipora.backend_springboot.repositorios.TokenAccesoRepository;
import com.temipora.backend_springboot.repositorios.UsuarioRepository;

/**
 * Recuperación de contraseña por correo. El enlace contiene un token aleatorio
 * de un solo uso y nunca inicia sesión: solo permite definir una nueva clave.
 */
@Service
public class RecuperacionContraseniaService {

    public static final String MENSAJE_GENERICO =
        "Si el correo está registrado, te enviamos las instrucciones para "
        + "restablecer tu contraseña. Revisá también la carpeta de spam.";

    private static final PropositoToken PROPOSITO =
        PropositoToken.RECUPERACION_CONTRASENIA;
    private static final String TIPO_EMAIL = "RECUPERACION_CONTRASENIA";
    private static final String TIPO_EMAIL_CONFIRMACION = "CONTRASENIA_ACTUALIZADA";
    private static final int VIGENCIA_MINUTOS = 45;
    private static final long ESPERA_SEGUNDOS = 60;
    private static final long MAX_SOLICITUDES_POR_HORA = 3;

    private final UsuarioRepository usuarioRepository;
    private final TokenAccesoRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailPlantillaService emailPlantillaService;
    private final EnvioEmailService envioEmailService;
    private final AuditoriaService auditoria;

    public RecuperacionContraseniaService(
            UsuarioRepository usuarioRepository,
            TokenAccesoRepository tokenRepository,
            PasswordEncoder passwordEncoder,
            EmailPlantillaService emailPlantillaService,
            EnvioEmailService envioEmailService,
            AuditoriaService auditoria) {
        this.usuarioRepository = usuarioRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailPlantillaService = emailPlantillaService;
        this.envioEmailService = envioEmailService;
        this.auditoria = auditoria;
    }

    /**
     * Envía el enlace si el correo pertenece a una cuenta. La respuesta es
     * siempre la misma para no revelar qué correos están registrados.
     */
    @Transactional
    public String solicitar(String correo) {
        if (correo == null || correo.isBlank()) {
            return MENSAJE_GENERICO;
        }

        Usuario usuario = usuarioRepository
            .findByCorreoIgnoreCase(correo.trim())
            .orElse(null);
        if (usuario == null) {
            return MENSAJE_GENERICO;
        }

        LocalDateTime ahora = LocalDateTime.now();
        if (debeEsperar(usuario.getIdUsuario(), ahora)) {
            return MENSAJE_GENERICO;
        }

        invalidarPendientes(usuario.getIdUsuario(), ahora);

        String crudo = TokenAccesoUtil.generar();
        TokenAcceso token = new TokenAcceso();
        token.setUsuario(usuario);
        token.setProposito(PROPOSITO);
        token.setTokenHash(TokenAccesoUtil.hash(crudo));
        token.setExpira(ahora.plusMinutes(VIGENCIA_MINUTOS));
        token = tokenRepository.save(token);

        String html = emailPlantillaService.recuperacionContrasenia(
            nombreMostrar(usuario), crudo, VIGENCIA_MINUTOS);
        envioEmailService.enviar(
            usuario,
            TIPO_EMAIL,
            token.getIdTokenAcceso(),
            "TOKEN_ACCESO",
            EmailPlantillaService.ASUNTO_RECUPERACION_CONTRASENIA,
            html,
            "recuperacion-contrasenia-" + token.getTokenHash());

        return MENSAJE_GENERICO;
    }

    /**
     * Define la nueva contraseña a partir del token. No emite sesión y cierra
     * las sesiones previas mediante la marca de actualización.
     */
    @Transactional
    public void restablecer(
            String tokenCrudo, String contraseniaNueva,
            String confirmarContrasenia) {
        if (tokenCrudo == null || tokenCrudo.isBlank()) {
            throw new AccesoEnlaceInvalidoException(
                "El enlace de recuperación no es válido.");
        }
        if (contraseniaNueva == null
                || !contraseniaNueva.equals(confirmarContrasenia)) {
            throw new IllegalArgumentException("Las contraseñas no coinciden.");
        }
        if (contraseniaNueva.length() < 8
                || !contraseniaNueva.matches("^(?=.*[A-Z])(?=.*\\d).*$")) {
            throw new IllegalArgumentException(
                "La contraseña debe tener al menos 8 caracteres, "
                + "una mayúscula y un número.");
        }

        LocalDateTime ahora = LocalDateTime.now();
        TokenAcceso token = tokenRepository
            .findByTokenHashForUpdate(TokenAccesoUtil.hash(tokenCrudo))
            .orElseThrow(() -> new AccesoEnlaceInvalidoException(
                "El enlace de recuperación no es válido."));

        if (token.getProposito() != PROPOSITO) {
            throw new AccesoEnlaceInvalidoException(
                "El enlace de recuperación no es válido.");
        }
        if (token.getUsadoEn() != null) {
            throw new AccesoEnlaceInvalidoException(
                "Este enlace ya fue usado. Solicitá uno nuevo.");
        }
        if (token.getExpira() == null || !token.getExpira().isAfter(ahora)) {
            throw new AccesoEnlaceInvalidoException(
                "Este enlace venció. Solicitá uno nuevo.");
        }

        Usuario usuario = token.getUsuario();
        if (usuario == null) {
            throw new AccesoEnlaceInvalidoException(
                "El enlace de recuperación no es válido.");
        }
        if (passwordEncoder.matches(contraseniaNueva, usuario.getContrasenia())) {
            throw new IllegalArgumentException(
                "La nueva contraseña debe ser distinta a la actual.");
        }

        usuario.setContrasenia(passwordEncoder.encode(contraseniaNueva));
        usuario.setContraseniaActualizadaEn(
            ahora.truncatedTo(ChronoUnit.SECONDS));
        usuarioRepository.save(usuario);

        token.setUsadoEn(ahora);
        tokenRepository.save(token);
        invalidarPendientes(usuario.getIdUsuario(), ahora);

        String rol = usuario.getRol() != null
                && usuario.getRol().getNombre() != null
            ? usuario.getRol().getNombre().name()
            : "";
        auditoria.registrarActor(
            AccionesAdmin.USUARIO_RECUPERAR_CONTRASENIA,
            "Usuario",
            usuario.getIdUsuario(),
            "Restableció su contraseña con un enlace de recuperación",
            usuario.getNombreUsuario(),
            rol);

        String nombre = nombreMostrar(usuario);
        envioEmailService.enviar(
            usuario,
            TIPO_EMAIL_CONFIRMACION,
            null,
            null,
            EmailPlantillaService.ASUNTO_CONTRASENIA_ACTUALIZADA,
            emailPlantillaService.contraseniaActualizada(nombre),
            "contrasenia-actualizada-" + usuario.getIdUsuario() + "-"
                + token.getTokenHash());
    }

    private boolean debeEsperar(Long idUsuario, LocalDateTime ahora) {
        TokenAcceso ultimo = tokenRepository
            .findFirstByUsuario_IdUsuarioAndPropositoOrderByCreadoEnDesc(
                idUsuario, PROPOSITO)
            .orElse(null);
        if (ultimo != null && ultimo.getCreadoEn() != null
                && ultimo.getCreadoEn().isAfter(
                    ahora.minusSeconds(ESPERA_SEGUNDOS))) {
            return true;
        }

        long solicitudes = tokenRepository
            .countByUsuario_IdUsuarioAndPropositoAndCreadoEnAfter(
                idUsuario, PROPOSITO, ahora.minusHours(1));
        return solicitudes >= MAX_SOLICITUDES_POR_HORA;
    }

    private void invalidarPendientes(Long idUsuario, LocalDateTime ahora) {
        List<TokenAcceso> pendientes = tokenRepository
            .findByUsuario_IdUsuarioAndPropositoAndUsadoEnIsNull(
                idUsuario, PROPOSITO);
        for (TokenAcceso pendiente : pendientes) {
            pendiente.setUsadoEn(ahora);
        }
        tokenRepository.saveAll(pendientes);
    }

    private String nombreMostrar(Usuario usuario) {
        if (usuario.getNombreDisplay() != null
                && !usuario.getNombreDisplay().isBlank()) {
            return usuario.getNombreDisplay();
        }
        return usuario.getNombreUsuario();
    }
}
