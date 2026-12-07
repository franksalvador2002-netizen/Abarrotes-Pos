package abarrotes.pos.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductoRequest {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 150)
    private String nombre;

    @NotBlank(message = "El código es obligatorio")
    @Size(max = 50)
    private String codigo;

    private Long categoriaId;

    @NotNull(message = "El precio de compra es obligatorio")
    @DecimalMin(value = "0.0", inclusive = true)
    private BigDecimal precioCompra;

    @NotNull(message = "El precio de venta es obligatorio")
    @DecimalMin(value = "0.0", inclusive = true)
    private BigDecimal precioVenta;

    @NotNull
    @Min(value = 0)
    private Integer stock = 0;

    @NotNull
    @Min(value = 0)
    private Integer stockMinimo = 5;

    @Size(max = 10)
    private String emoji = "📦";

    private Boolean activo = true;
}
