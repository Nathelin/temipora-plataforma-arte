package com.temipora.backend_springboot.controladores;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.temipora.backend_springboot.modelo.RestablecerContraseniaDTO;
import com.temipora.backend_springboot.modelo.SolicitarRecuperacionContraseniaDTO;
import com.temipora.backend_springboot.servicios.AccesoEnlaceInvalidoException;
import com.temipora.backend_springboot.servicios.RecuperacionContraseniaService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth/recuperar-contrasenia")
public class RecuperacionContraseniaController {

    private final RecuperacionContraseniaService recuperacionService;

    public RecuperacionContraseniaController(
            RecuperacionContraseniaService recuperacionService) {
        this.recuperacionService = recuperacionService;
    }

    @PostMapping
    public ResponseEntity<Map<String, String>> solicitar(
            @Valid @RequestBody SolicitarRecuperacionContraseniaDTO dto) {
        String mensaje = recuperacionService.solicitar(dto.getCorreo());
        return ResponseEntity.ok(Map.of("message", mensaje));
    }

    @PostMapping("/confirmar")
    public ResponseEntity<Map<String, String>> confirmar(
            @Valid @RequestBody RestablecerContraseniaDTO dto) {
        try {
            recuperacionService.restablecer(
                dto.getToken(),
                dto.getContraseniaNueva(),
                dto.getConfirmarContrasenia());
            return ResponseEntity.ok(Map.of(
                "message",
                "Contraseña actualizada. La próxima vez que inicies sesión, "
                + "usá la nueva."));
        } catch (AccesoEnlaceInvalidoException e) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", e.getMessage()));
        }
    }
}
