package abarrotes.pos.service;

import abarrotes.pos.dto.request.ClienteRequest;
import abarrotes.pos.dto.response.ClienteResponse;

import java.util.List;

public interface ClienteService {
    List<ClienteResponse> listarTodos();
    List<ClienteResponse> listarActivos();
    ClienteResponse obtenerPorId(Long id);
    List<ClienteResponse> buscar(String termino);
    ClienteResponse crear(ClienteRequest request);
    ClienteResponse actualizar(Long id, ClienteRequest request);
    void eliminar(Long id);
}
