package abarrotes.pos.dto.request;


import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class VentaDetalleRequest {
    @NotNull(message = "El producto es obligatorio")
    private Long productoId;

    @NotNull
    @Min(value = 1, message = "La cantidad minima es 1")
    private Integer cantidad;


}
