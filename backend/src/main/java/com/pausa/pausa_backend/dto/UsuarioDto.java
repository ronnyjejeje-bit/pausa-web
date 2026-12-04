package com.pausa.pausa_backend.dto;

import com.pausa.pausa_backend.model.Rol;
import com.pausa.pausa_backend.model.Usuario;

public record UsuarioDto(Long id, String nombre, String email, Rol rol) {

    public static UsuarioDto de(Usuario u) {
        return new UsuarioDto(u.getId(), u.getNombre(), u.getEmail(), u.getRol());
    }
}