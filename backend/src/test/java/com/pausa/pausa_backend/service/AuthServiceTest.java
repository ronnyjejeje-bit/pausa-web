package com.pausa.pausa_backend.service;

import com.pausa.pausa_backend.dto.AuthResponse;
import com.pausa.pausa_backend.dto.LoginRequest;
import com.pausa.pausa_backend.dto.RegisterRequest;
import com.pausa.pausa_backend.exception.ConflictoException;
import com.pausa.pausa_backend.exception.CredencialesInvalidasException;
import com.pausa.pausa_backend.model.Rol;
import com.pausa.pausa_backend.model.Usuario;
import com.pausa.pausa_backend.repository.UsuarioRepository;
import com.pausa.pausa_backend.security.JwtService;
import com.pausa.pausa_backend.security.TokenBlacklist;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UsuarioRepository repo;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private AuthService service;

    @BeforeEach
    void setUp() {
        JwtService jwt = new JwtService("0123456789012345678901234567890123456789", 60);
        service = new AuthService(repo, encoder, jwt, new TokenBlacklist());
    }

    @Test
    void registroGuardaHashYNoTextoPlano() {
        when(repo.existsByEmailIgnoreCase("nuevo@x.pe")).thenReturn(false);
        when(repo.save(any(Usuario.class))).thenAnswer(inv -> {
            Usuario u = inv.getArgument(0);
            u.setId(10L);
            return u;
        });

        AuthResponse r = service.register(new RegisterRequest("Nuevo", "Nuevo@X.pe", "clave1234", "HOST"));

        ArgumentCaptor<Usuario> captor = ArgumentCaptor.forClass(Usuario.class);
        verify(repo).save(captor.capture());
        assertNotEquals("clave1234", captor.getValue().getPasswordHash());
        assertTrue(captor.getValue().getPasswordHash().startsWith("$2"));
        assertEquals("nuevo@x.pe", captor.getValue().getEmail());
        assertEquals(Rol.HOST, r.usuario().rol());
        assertFalse(r.token().isBlank());
    }

    @Test
    void registroNuncaCreaAdmin() {
        when(repo.existsByEmailIgnoreCase("a@x.pe")).thenReturn(false);
        when(repo.save(any(Usuario.class))).thenAnswer(inv -> inv.getArgument(0));

        AuthResponse r = service.register(new RegisterRequest("A", "a@x.pe", "clave1234", "ADMIN"));

        assertEquals(Rol.USER, r.usuario().rol());
    }

    @Test
    void registroConCorreoRepetidoDaConflicto() {
        when(repo.existsByEmailIgnoreCase("dup@x.pe")).thenReturn(true);

        assertThrows(ConflictoException.class,
                () -> service.register(new RegisterRequest("D", "dup@x.pe", "clave1234", "USER")));
    }

    @Test
    void loginConClaveIncorrectaFalla() {
        Usuario u = Usuario.builder().id(1L).nombre("U").email("u@x.pe")
                .passwordHash(encoder.encode("correcta123")).rol(Rol.USER).build();
        when(repo.findByEmailIgnoreCase("u@x.pe")).thenReturn(Optional.of(u));

        assertThrows(CredencialesInvalidasException.class,
                () -> service.login(new LoginRequest("u@x.pe", "incorrecta")));
    }

    @Test
    void loginCorrectoDevuelveTokenYRol() {
        Usuario u = Usuario.builder().id(1L).nombre("U").email("u@x.pe")
                .passwordHash(encoder.encode("correcta123")).rol(Rol.USER).build();
        when(repo.findByEmailIgnoreCase("u@x.pe")).thenReturn(Optional.of(u));

        AuthResponse r = service.login(new LoginRequest("u@x.pe", "correcta123"));

        assertEquals(Rol.USER, r.usuario().rol());
        assertFalse(r.token().isBlank());
    }
}
