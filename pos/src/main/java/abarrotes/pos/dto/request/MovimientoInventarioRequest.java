package abarrotes.pos.dto.request;


import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class MovimientoInventarioRequest {
    @NotNull(message = "El producto es obligatorio")
    private Long productoId;

    @NotBlank(message = "El tipo es obligatorio")
    @Pattern(regexp = "ENTRADA|SALIDA", message = "El tipo debe ser ENTRADA o SALIDA")
    private String tipo;

    @NotNull
    @Min(value = 1, message = "La cantidad minima debe ser 1")
    private Integer cantidad;

    @Size(max = 100)
    private String motivo;


}
