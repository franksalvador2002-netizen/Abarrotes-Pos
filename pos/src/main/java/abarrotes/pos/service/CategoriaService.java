package abarrotes.pos.service;

import abarrotes.pos.dto.request.CategoriaRequest;
import abarrotes.pos.dto.response.CategoriaResponse;

import java.util.List;

public interface CategoriaService {
    List<CategoriaResponse> listarTodas();
    List<CategoriaResponse> listarActivas();
    CategoriaResponse obtenerPorId(Long id);
    CategoriaResponse crear(CategoriaRequest request);
    CategoriaResponse actualizar(Long id, CategoriaRequest request);
    void eliminar(Long id);

}
