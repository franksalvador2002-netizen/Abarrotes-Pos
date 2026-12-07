package abarrotes.pos.dto.response;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class LoginResponse {
private String token;
private String tipo = "bearer";
private String username;
private String nombre;

private List<String> roles;

    public LoginResponse(String token, String username, String nombre, List<String> roles) {
        this.token = token;
        this.tipo = tipo;
        this.username = username;
        this.nombre = nombre;
        this.roles = roles;
    }
}
