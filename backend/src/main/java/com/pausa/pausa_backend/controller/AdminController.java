package com.pausa.pausa_backend.controller;

import com.pausa.pausa_backend.dto.CambioRolRequest;
import com.pausa.pausa_backend.dto.UsuarioDto;
import com.pausa.pausa_backend.exception.AccesoDenegadoException;
import com.pausa.pausa_backend.exception.RecursoNoEncontradoException;
import com.pausa.pausa_backend.model.Rol;
import com.pausa.pausa_backend.model.Usuario;
import com.pausa.pausa_backend.repository.UsuarioRepository;
import com.pausa.pausa_backend.security.UsuarioAutenticado;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Solo ADMIN (lo exige SecurityConfig para /api/v1/admin/**). */
@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UsuarioRepository usuarios;

    @GetMapping("/usuarios")
    public ResponseEntity<List<UsuarioDto>> listar() {
        return ResponseEntity.ok(usuarios.findAll().stream().map(UsuarioDto::de).toList());
    }

    @PatchMapping("/usuarios/{id}/rol")
    public ResponseEntity<UsuarioDto> cambiarRol(@PathVariable Long id,
                                                 @Valid @RequestBody CambioRolRequest body,
                                                 Authentication auth) {
        Long yo = ((UsuarioAutenticado) auth.getPrincipal()).id();
        if (yo.equals(id)) {
            throw new AccesoDenegadoException("No puedes cambiar tu propio rol");
        }
        Usuario u = usuarios.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado con id: " + id));
        u.setRol(Rol.valueOf(body.rol()));
        return ResponseEntity.ok(UsuarioDto.de(usuarios.save(u)));
    }
}
