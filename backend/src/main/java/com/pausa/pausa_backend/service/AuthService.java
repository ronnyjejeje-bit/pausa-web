package com.pausa.pausa_backend.service;

import com.pausa.pausa_backend.dto.AuthResponse;
import com.pausa.pausa_backend.dto.LoginRequest;
import com.pausa.pausa_backend.dto.RegisterRequest;
import com.pausa.pausa_backend.dto.UsuarioDto;
import com.pausa.pausa_backend.exception.ConflictoException;
import com.pausa.pausa_backend.exception.CredencialesInvalidasException;
import com.pausa.pausa_backend.exception.RecursoNoEncontradoException;
import com.pausa.pausa_backend.model.Rol;
import com.pausa.pausa_backend.model.Usuario;
import com.pausa.pausa_backend.repository.UsuarioRepository;
import com.pausa.pausa_backend.security.JwtService;
import com.pausa.pausa_backend.security.TokenBlacklist;
import io.jsonwebtoken.Claims;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final TokenBlacklist blacklist;

    public AuthService(UsuarioRepository usuarios, PasswordEncoder encoder, JwtService jwt, TokenBlacklist blacklist) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.jwt = jwt;
        this.blacklist = blacklist;
    }

    @Transactional
    public AuthResponse register(RegisterRequest r) {
        String email = r.email().trim().toLowerCase();
        if (usuarios.existsByEmailIgnoreCase(email)) {
            throw new ConflictoException("Ese correo ya está registrado");
        }
        // Defensa en profundidad: cualquier valor distinto de HOST queda como USER, nunca ADMIN.
        Rol rol = "HOST".equals(r.rol()) ? Rol.HOST : Rol.USER;
        Usuario u = usuarios.save(Usuario.builder()
                .nombre(r.nombre().trim())
                .email(email)
                .passwordHash(encoder.encode(r.password()))
                .rol(rol)
                .build());
        return respuesta(u);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest r) {
        Usuario u = usuarios.findByEmailIgnoreCase(r.email().trim())
                .filter(x -> Boolean.TRUE.equals(x.getActivo()))
                .filter(x -> encoder.matches(r.password(), x.getPasswordHash()))
                .orElseThrow(() -> new CredencialesInvalidasException("Correo o contraseña incorrectos"));
        return respuesta(u);
    }

    @Transactional(readOnly = true)
    public UsuarioDto me(Long usuarioId) {
        return usuarios.findById(usuarioId)
                .map(UsuarioDto::de)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado con id: " + usuarioId));
    }

    public void logout(String token) {
        Claims c = jwt.leer(token);
        blacklist.revocar(c.getId(), c.getExpiration().toInstant());
    }

    private AuthResponse respuesta(Usuario u) {
        return new AuthResponse(jwt.generar(u), UsuarioDto.de(u));
    }
}
