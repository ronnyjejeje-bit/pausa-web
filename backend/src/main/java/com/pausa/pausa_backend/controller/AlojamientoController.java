package com.pausa.pausa_backend.controller;

import com.pausa.pausa_backend.dto.AlojamientoRequestDto;
import com.pausa.pausa_backend.dto.AlojamientoResponseDto;
import com.pausa.pausa_backend.model.Rol;
import com.pausa.pausa_backend.security.UsuarioAutenticado;
import com.pausa.pausa_backend.service.AlojamientoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/alojamientos")
@RequiredArgsConstructor
public class AlojamientoController {

    private final AlojamientoService alojamientoService;

    @GetMapping
    public ResponseEntity<List<AlojamientoResponseDto>> listarTodos() {
        return ResponseEntity.ok(alojamientoService.obtenerTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AlojamientoResponseDto> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(alojamientoService.obtenerPorId(id));
    }

    @GetMapping("/buscar")
    public ResponseEntity<List<AlojamientoResponseDto>> buscarPorCiudad(@RequestParam String ciudad) {
        return ResponseEntity.ok(alojamientoService.buscarPorCiudad(ciudad));
    }

    @GetMapping("/filtrar")
    public ResponseEntity<List<AlojamientoResponseDto>> filtrar(
            @RequestParam BigDecimal precioMax,
            @RequestParam Integer capacidadMin) {
        return ResponseEntity.ok(alojamientoService.filtrarPorPrecioYCapacidad(precioMax, capacidadMin));
    }

    @PostMapping
    public ResponseEntity<AlojamientoResponseDto> crear(@Valid @RequestBody AlojamientoRequestDto request,
                                                        Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(alojamientoService.crear(request, usuarioId(auth)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AlojamientoResponseDto> actualizar(@PathVariable Long id,
                                                             @Valid @RequestBody AlojamientoRequestDto request,
                                                             Authentication auth) {
        return ResponseEntity.ok(alojamientoService.actualizar(id, request, usuarioId(auth), esAdmin(auth)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> desactivar(@PathVariable Long id, Authentication auth) {
        alojamientoService.desactivar(id, usuarioId(auth), esAdmin(auth));
        return ResponseEntity.noContent().build();
    }

    private Long usuarioId(Authentication auth) {
        return auth == null ? null : ((UsuarioAutenticado) auth.getPrincipal()).id();
    }

    private boolean esAdmin(Authentication auth) {
        return auth != null && ((UsuarioAutenticado) auth.getPrincipal()).rol() == Rol.ADMIN;
    }
}