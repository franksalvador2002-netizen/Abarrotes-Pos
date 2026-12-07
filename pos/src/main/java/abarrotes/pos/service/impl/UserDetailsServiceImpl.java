package abarrotes.pos.service.impl;
import abarrotes.pos.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {

        //Vamos a buscar un usuario

        var usuario = usuarioRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado " + username));


        var authorities = usuario.getRoles().stream().map(rol-> new SimpleGrantedAuthority(rol.getNombre()))
                .toList();
        return User.builder().username(usuario.getUsername()).password(usuario.getPassword()).authorities(authorities)
                .disabled(!usuario.isActivo()).build();
    }
}