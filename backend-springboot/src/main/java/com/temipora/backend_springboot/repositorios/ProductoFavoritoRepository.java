package com.temipora.backend_springboot.repositorios;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.temipora.backend_springboot.modelo.EstadoProducto;
import com.temipora.backend_springboot.modelo.EstadoVariante;
import com.temipora.backend_springboot.modelo.ProductoFavorito;
import com.temipora.backend_springboot.modelo.ProductoFavoritoId;

public interface ProductoFavoritoRepository
        extends JpaRepository<ProductoFavorito, ProductoFavoritoId> {

    @Query(value = """
        SELECT f FROM ProductoFavorito f
        JOIN f.producto p
        JOIN p.artista a
        WHERE f.id.idUsuario = :idUsuario
          AND (:q IS NULL
               OR LOWER(p.titulo) LIKE :q
               OR LOWER(a.nombreUsuario) LIKE :q
               OR LOWER(COALESCE(a.nombreDisplay, '')) LIKE :q)
          AND (:estado IS NULL
               OR (:estado = 'DISPONIBLE'
                   AND p.estado = :publicado
                   AND a.estadoCuenta = true
                   AND EXISTS (SELECT v FROM ProductoVariante v
                               WHERE v.producto = p
                                 AND v.estado = :varianteDisponible
                                 AND (v.stockDisponible IS NULL
                                      OR v.stockDisponible > 0)))
               OR (:estado = 'NO_DISPONIBLE'
                   AND (p.estado <> :publicado
                        OR a.estadoCuenta = false
                        OR NOT EXISTS (SELECT v FROM ProductoVariante v
                                       WHERE v.producto = p
                                         AND v.estado = :varianteDisponible
                                         AND (v.stockDisponible IS NULL
                                              OR v.stockDisponible > 0)))))
        """,
        countQuery = """
        SELECT COUNT(f) FROM ProductoFavorito f
        JOIN f.producto p
        JOIN p.artista a
        WHERE f.id.idUsuario = :idUsuario
          AND (:q IS NULL
               OR LOWER(p.titulo) LIKE :q
               OR LOWER(a.nombreUsuario) LIKE :q
               OR LOWER(COALESCE(a.nombreDisplay, '')) LIKE :q)
          AND (:estado IS NULL
               OR (:estado = 'DISPONIBLE'
                   AND p.estado = :publicado
                   AND a.estadoCuenta = true
                   AND EXISTS (SELECT v FROM ProductoVariante v
                               WHERE v.producto = p
                                 AND v.estado = :varianteDisponible
                                 AND (v.stockDisponible IS NULL
                                      OR v.stockDisponible > 0)))
               OR (:estado = 'NO_DISPONIBLE'
                   AND (p.estado <> :publicado
                        OR a.estadoCuenta = false
                        OR NOT EXISTS (SELECT v FROM ProductoVariante v
                                       WHERE v.producto = p
                                         AND v.estado = :varianteDisponible
                                         AND (v.stockDisponible IS NULL
                                              OR v.stockDisponible > 0)))))
        """)
    @EntityGraph(attributePaths = {"producto", "producto.artista"})
    Page<ProductoFavorito> buscar(
        @Param("idUsuario") Long idUsuario,
        @Param("q") String q,
        @Param("estado") String estado,
        @Param("publicado") EstadoProducto publicado,
        @Param("varianteDisponible") EstadoVariante varianteDisponible,
        Pageable pageable);

    Optional<ProductoFavorito> findByUsuarioIdUsuarioAndProductoIdProducto(
            Long idUsuario, Long idProducto);

    boolean existsByUsuarioIdUsuarioAndProductoIdProducto(
            Long idUsuario, Long idProducto);

    @Query("SELECT f.id.idProducto FROM ProductoFavorito f WHERE f.id.idUsuario = :idUsuario")
    List<Long> findIdsProductoByUsuario(@Param("idUsuario") Long idUsuario);
}
