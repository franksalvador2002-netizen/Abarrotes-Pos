package abarrotes.pos.service.impl;


import abarrotes.pos.dto.request.MovimientoInventarioRequest;
import abarrotes.pos.dto.response.MovimientoInventarioResponse;
import abarrotes.pos.entity.MovimientoInventario;
import abarrotes.pos.entity.Producto;
import abarrotes.pos.repository.MovimientoInventarioRepository;
import abarrotes.pos.repository.ProductoRepository;
import abarrotes.pos.service.InventarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InventarioServiceImpl implements InventarioService {

    private final MovimientoInventarioRepository movimientoInventarioRepository;
    private final ProductoRepository productoRepository;

    @Override
    @Transactional(readOnly = true)
    public List<MovimientoInventarioResponse> listarMovimientos() {
        return movimientoInventarioRepository.findAllByOrderByFechaDesc().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public MovimientoInventarioResponse registrarMovimiento(MovimientoInventarioRequest request) {
        Producto producto = productoRepository.findById(request.getProductoId())
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        int nuevoStock;

        if ("ENTRADA".equalsIgnoreCase(request.getTipo())) {
            nuevoStock = producto.getStock() + request.getCantidad();
        } else if ("SALIDA".equalsIgnoreCase(request.getTipo())) {
            if (request.getCantidad() > producto.getStock()) {
                throw new RuntimeException("Stock insuficiente. Disponible: " + producto.getStock());
            }
            nuevoStock = producto.getStock() - request.getCantidad();
        } else {
            throw new RuntimeException("Tipo de movimiento inválido. Use ENTRADA o SALIDA");
        }

        producto.setStock(nuevoStock);
        productoRepository.save(producto);

        MovimientoInventario movimiento = MovimientoInventario.builder()
                .producto(producto)
                .tipo(request.getTipo().toUpperCase())
                .cantidad(request.getCantidad())
                .motivo(request.getMotivo())
                .stockResultante(nuevoStock)
                .build();

        return toResponse(movimientoInventarioRepository.save(movimiento));
    }

    private MovimientoInventarioResponse toResponse(MovimientoInventario movimiento) {
        return MovimientoInventarioResponse.builder()
                .id(movimiento.getId())
                .productoId(movimiento.getProducto().getId())
                .productoNombre(movimiento.getProducto().getNombre())
                .tipo(movimiento.getTipo())
                .cantidad(movimiento.getCantidad())
                .motivo(movimiento.getMotivo())
                .stockResultante(movimiento.getStockResultante())
                .fecha(movimiento.getFecha())
                .build();
    }
}
