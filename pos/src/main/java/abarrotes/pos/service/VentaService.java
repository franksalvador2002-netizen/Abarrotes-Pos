package abarrotes.pos.service;

import abarrotes.pos.dto.request.VentaRequest;
import abarrotes.pos.dto.response.VentaResponse;

import java.util.List;

public interface VentaService {
    List<VentaResponse> listarTodas();
    VentaResponse obtenerPorId(Long id);
    VentaResponse registrarVenta(VentaRequest request);
}
