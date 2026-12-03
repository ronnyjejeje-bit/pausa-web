package com.pausa.pausa_backend.dto;

public record AuthResponse(String token, UsuarioDto usuario) {
}