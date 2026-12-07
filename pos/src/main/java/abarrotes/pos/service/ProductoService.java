package abarrotes.pos.service;

import abarrotes.pos.dto.request.ProductoRequest;
import abarrotes.pos.dto.response.ProductoResponse;

import java.util.List;

public interface ProductoService {
    List<ProductoResponse> listarTodos();
    List<ProductoResponse> listarActivos();
    ProductoResponse obtenerPorId(Long id);
    List<ProductoResponse> buscarPorNombre(String nombre);
    List<ProductoResponse> listarStockBajo();
    ProductoResponse crear(ProductoRequest request);
    ProductoResponse actualizar(Long id, ProductoRequest request);
    void eliminar(Long id);
}
