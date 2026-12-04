package com.pausa.pausa_backend.controller;

import com.pausa.pausa_backend.dto.AuthResponse;
import com.pausa.pausa_backend.dto.LoginRequest;
import com.pausa.pausa_backend.dto.RegisterRequest;
import com.pausa.pausa_backend.dto.UsuarioDto;
import com.pausa.pausa_backend.security.UsuarioAutenticado;
import com.pausa.pausa_backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<UsuarioDto> me(Authentication auth) {
        return ResponseEntity.ok(authService.me(((UsuarioAutenticado) auth.getPrincipal()).id()));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@RequestHeader("Authorization") String header) {
        authService.logout(header.substring(7));
        return ResponseEntity.noContent().build();
    }
}
