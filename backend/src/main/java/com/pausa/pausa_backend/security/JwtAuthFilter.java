package com.pausa.pausa_backend.security;

import com.pausa.pausa_backend.repository.UsuarioRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/** Lee el Bearer token y, si es válido, autentica con el rol ACTUAL guardado en la base de datos. */
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwt;
    private final UsuarioRepository usuarios;
    private final TokenBlacklist blacklist;

    public JwtAuthFilter(JwtService jwt, UsuarioRepository usuarios, TokenBlacklist blacklist) {
        this.jwt = jwt;
        this.usuarios = usuarios;
        this.blacklist = blacklist;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            try {
                Claims claims = jwt.leer(header.substring(7));
                if (!blacklist.estaRevocado(claims.getId())) {
                    Long uid = ((Number) claims.get("uid")).longValue();
                    usuarios.findById(uid)
                            .filter(u -> Boolean.TRUE.equals(u.getActivo()))
                            .ifPresent(u -> {
                                var principal = new UsuarioAutenticado(u.getId(), u.getEmail(), u.getRol());
                                var auth = new UsernamePasswordAuthenticationToken(principal, null,
                                        List.of(new SimpleGrantedAuthority("ROLE_" + u.getRol().name())));
                                SecurityContextHolder.getContext().setAuthentication(auth);
                            });
                }
            } catch (JwtException | IllegalArgumentException | NullPointerException ex) {
                // Token inválido o expirado: la petición sigue sin autenticar y las rutas protegidas darán 401.
            }
        }
        chain.doFilter(request, response);
    }
}
