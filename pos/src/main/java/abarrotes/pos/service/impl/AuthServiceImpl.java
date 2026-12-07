package abarrotes.pos.service.impl;
import abarrotes.pos.dto.request.LoginRequest;
import abarrotes.pos.dto.request.RegisterRequest;
import abarrotes.pos.dto.response.LoginResponse;
import abarrotes.pos.entity.Rol;
import abarrotes.pos.entity.Usuario;
import abarrotes.pos.repository.RolRepository;
import abarrotes.pos.repository.UsuarioRepository;
import abarrotes.pos.service.IAuthService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor

public class AuthServiceImpl implements IAuthService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtServiceImpl jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsServiceImpl userDetailsService;

    @Override
    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(),request.getPassword())
        );
        var usuario = usuarioRepository.findByUsername(request.getUsername()).orElseThrow();
        var userDetails = userDetailsService.loadUserByUsername(request.getUsername());
        var token = jwtService.generarToken(userDetails);

        List<String> roles = usuario.getRoles().stream()
                .map(Rol::getNombre).toList();
        return new LoginResponse(token,usuario.getUsername(),usuario.getNombre(),roles);
    }


    @Override
    @Transactional
    public LoginResponse register(RegisterRequest request) {
        if (usuarioRepository.existsByUsername(request.getUsername())){
            throw new RuntimeException("El usurname ya esta en uso" + request.getUsername());
        }
        String rolBuscado = request.getRol() != null ? request.getRol().trim() : "";
        Rol rol = rolRepository.findByNombre(request.getRol())
                .orElseThrow(()-> new RuntimeException("Rol no encontrado" + request.getRol()));

        Usuario usuario = new Usuario();
        usuario.setUsername(request.getUsername());
        usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        usuario.setNombre(request.getNombre());
        usuario.setActivo(true);
        usuario.setRoles(Set.of(rol));
        usuarioRepository.save(usuario);


        var userDetails = userDetailsService.loadUserByUsername(request.getUsername());
        var token = jwtService.generarToken(userDetails);

        return new LoginResponse(token,usuario.getUsername(),usuario.getNombre(),List.of(rol.getNombre()));
    }
}
