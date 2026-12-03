package com.pausa.pausa_backend.security;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Tokens revocados por logout. En memoria: se vacía al reiniciar el backend. */
@Component
public class TokenBlacklist {

    private final Map<String, Instant> revocados = new ConcurrentHashMap<>();

    public void revocar(String jti, Instant expira) {
        limpiar();
        if (jti != null) {
            revocados.put(jti, expira);
        }
    }

    public boolean estaRevocado(String jti) {
        return jti != null && revocados.containsKey(jti);
    }

    private void limpiar() {
        Instant ahora = Instant.now();
        revocados.entrySet().removeIf(e -> e.getValue().isBefore(ahora));
    }
}
