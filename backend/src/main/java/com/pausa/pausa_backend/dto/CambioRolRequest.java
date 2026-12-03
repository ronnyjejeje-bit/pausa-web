package com.pausa.pausa_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record CambioRolRequest(
        @NotBlank(message = "El rol es obligatorio")
        @Pattern(regexp = "USER|HOST|ADMIN", message = "El rol debe ser USER, HOST o ADMIN")
        String rol
) {
}