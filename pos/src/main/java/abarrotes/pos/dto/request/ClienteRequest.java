package abarrotes.pos.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ClienteRequest {
    @NotBlank(message = "El nombre es Obligatorio")
    @Size(max = 80)
    private String nombre;

    @NotBlank(message = "El apellido es Obligatorio")
    @Size(max = 80)
    private  String apellido;

    @NotBlank
    @Size(max = 10)
    private String tipoDoc = "DNI";

    @NotBlank(message = "El documento es obligatorio")
    @Size(max = 20)
    private String documento;

    @Size(max = 20)
    private String telefono;

    @Email(message = "Email invalido")
    @Size(max = 120)
    private  String email;

    @Size(max = 200)
    private String direccion;

    private Boolean activo = true;
}
