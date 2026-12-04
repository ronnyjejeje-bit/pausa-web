package com.pausa.pausa_backend.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AlojamientoRequestDto {

    @NotBlank(message = "El título es obligatorio")
    private String titulo;

    private String descripcion;

    @NotBlank(message = "La ciudad es obligatoria")
    private String ciudad;

    private String direccion;

    @NotNull(message = "El precio por noche es obligatorio")
    @DecimalMin(value = "0.0", inclusive = false)
    private BigDecimal precioPorNoche;

    @NotNull(message = "La capacidad máxima es obligatoria")
    @Min(value = 1)
    private Integer capacidadMaxima;

    private String imagenUrl;

    @Pattern(regexp = "apartment|house|cabin|villa|boutique",
            message = "El tipo debe ser: apartment, house, cabin, villa o boutique")
    private String tipo;

    @Size(max = 100, message = "La región admite hasta 100 caracteres")
    private String region;

    @Min(value = 0, message = "Los dormitorios no pueden ser negativos")
    private Integer dormitorios;

    @Min(value = 0, message = "Las camas no pueden ser negativas")
    private Integer camas;

    @NotNull(message = "El número de baños es obligatorio")
@Min(value = 1, message = "El alojamiento debe tener al menos un baño")
private Integer banos;

    @DecimalMin(value = "0.0", message = "La tarifa de limpieza no puede ser negativa")
    private BigDecimal tarifaLimpieza;
}