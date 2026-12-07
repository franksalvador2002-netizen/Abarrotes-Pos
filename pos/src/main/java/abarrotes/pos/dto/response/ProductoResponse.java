package abarrotes.pos.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class ProductoResponse {
    private Long id;
    private String nombre;
    private String codigo;
    private Long categoriaId;
    private String categoriaNombre;
    private BigDecimal precioCompra;
    private BigDecimal precioVenta;
    private Integer stock;
    private Integer stockMinimo;
    private String emoji;
    private Boolean activo;
    private LocalDateTime createtAt;
}
