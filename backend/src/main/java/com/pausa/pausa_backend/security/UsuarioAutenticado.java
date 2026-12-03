package com.pausa.pausa_backend.security;

import com.pausa.pausa_backend.model.Rol;

public record UsuarioAutenticado(Long id, String email, Rol rol) {
}
