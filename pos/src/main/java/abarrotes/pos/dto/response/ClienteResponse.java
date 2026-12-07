package abarrotes.pos.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class ClienteResponse {
    private Long id;
    private String nombre;
    private String apellido;
    private String tipoDoc;
    private String documento;
    private String telefono;
    private String email;
    private String direccion;
    private BigDecimal totalComprado;
    private Boolean activo;
    private LocalDateTime fechaRegistro;
}
