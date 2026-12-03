package com.pausa.pausa_backend.security;

import com.pausa.pausa_backend.model.Rol;
import com.pausa.pausa_backend.model.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class JwtServiceTest {

    private final JwtService jwt = new JwtService("0123456789012345678901234567890123456789", 60);

    private Usuario usuario() {
        return Usuario.builder().id(5L).nombre("Ana").email("ana@x.pe").rol(Rol.HOST).build();
    }

    @Test
    void generaYLeeElToken() {
        Claims c = jwt.leer(jwt.generar(usuario()));
        assertEquals("ana@x.pe", c.getSubject());
        assertEquals("HOST", c.get("rol", String.class));
        assertEquals(5L, ((Number) c.get("uid")).longValue());
    }

    @Test
    void tokenManipuladoSeRechaza() {
        String token = jwt.generar(usuario()) + "x";
        assertThrows(JwtException.class, () -> jwt.leer(token));
    }

    @Test
    void secretoCortoNoArranca() {
        assertThrows(IllegalStateException.class, () -> new JwtService("corto", 60));
    }
}
