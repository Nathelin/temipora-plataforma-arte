package com.temipora.backend_springboot.servicios;

import java.math.BigDecimal;
import java.util.List;

public record OfertaEmail(
        Long idOferta,
        String nombreServicio,
        String nombreArtista,
        String imagen,
        String precioDesde,
        String moneda,
        BigDecimal porcentajeDescuento,
        String motivo,
        List<String> razones,
        String url) {

    public OfertaEmail(
            Long idOferta,
            String nombreServicio,
            String nombreArtista,
            String imagen,
            String precioDesde,
            String moneda,
            BigDecimal porcentajeDescuento,
            String motivo,
            String url) {
        this(idOferta, nombreServicio, nombreArtista, imagen, precioDesde,
            moneda, porcentajeDescuento, motivo, List.of(), url);
    }

    public OfertaEmail {
        razones = razones == null ? List.of() : List.copyOf(razones);
    }
}
