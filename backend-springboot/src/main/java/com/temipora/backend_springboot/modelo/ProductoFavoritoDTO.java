package com.temipora.backend_springboot.modelo;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductoFavoritoDTO {

    private Long idProducto;
    private LocalDateTime fechaAgregado;
    private boolean disponible;
    private EstadoProducto estado;
    private boolean artistaActivo;
    private ProductoCatalogoDTO producto;

    public static ProductoFavoritoDTO desde(
            ProductoFavorito favorito,
            ProductoCatalogoDTO producto) {
        Producto entidad = favorito.getProducto();
        boolean artistaActivo = entidad.getArtista() == null
            || entidad.getArtista().isEstadoCuenta();
        boolean disponible = entidad.getEstado() == EstadoProducto.DISPONIBLE
            && artistaActivo
            && entidad.getVariantes().stream()
                .anyMatch(ProductoVariante::estaDisponible);

        return ProductoFavoritoDTO.builder()
            .idProducto(favorito.getId().getIdProducto())
            .fechaAgregado(favorito.getFechaAgregado())
            .disponible(disponible)
            .estado(entidad.getEstado())
            .artistaActivo(artistaActivo)
            .producto(producto)
            .build();
    }
}
