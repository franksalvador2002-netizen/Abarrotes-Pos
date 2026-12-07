package abarrotes.pos.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class MovimientoInventarioResponse {
    private Long id;
    private Long productoId;
    private String productoNombre;
    private String tipo;
    private Integer cantidad;
    private String motivo;
    private Integer stockResultante;
    private LocalDateTime fecha;

}
