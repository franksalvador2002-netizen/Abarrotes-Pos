package abarrotes.pos.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class VentaRequest {
    private Long clienteId;
    @NotBlank(message = "El método de pago es obligatorio")
    private String metodoPago;

    @NotEmpty(message = "Debe haber al menos un producto")
    @Valid
    private List<VentaDetalleRequest> detalles;


}
