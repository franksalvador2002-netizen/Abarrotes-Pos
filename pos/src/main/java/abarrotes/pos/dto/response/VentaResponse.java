package abarrotes.pos.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class VentaResponse {
    private Long id;
    private String codigo;
    private Long clienteId;
    private String clienteNombre;
    private BigDecimal subTotal;
    private BigDecimal igv;
    private BigDecimal total;
    private String metodoPago;
    private String estado;
    private LocalDateTime fecha;
    private List<VentaDetalleResponse> detalles;

}
