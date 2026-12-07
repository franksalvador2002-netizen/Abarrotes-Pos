package abarrotes.pos.repository;


import abarrotes.pos.entity.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductoRepository extends JpaRepository<Producto,Long> {
    Optional<Producto> findByCodigo(String codigo);
        List<Producto> findByActivoTrue();
        List<Producto> findByCategoriaId(Long categoriaId);
        List<Producto> findByStockLessThanEqualAndActivoTrue(Integer stock);
        List<Producto> findByNombreContainingIgnoreCase(String nombre);
}
