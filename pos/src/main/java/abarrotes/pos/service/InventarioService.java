package abarrotes.pos.service;

import abarrotes.pos.dto.request.MovimientoInventarioRequest;
import abarrotes.pos.dto.response.MovimientoInventarioResponse;

import java.util.List;

public interface InventarioService {
    List<MovimientoInventarioResponse> listarMovimientos();
    MovimientoInventarioResponse registrarMovimiento(MovimientoInventarioRequest request);
}
