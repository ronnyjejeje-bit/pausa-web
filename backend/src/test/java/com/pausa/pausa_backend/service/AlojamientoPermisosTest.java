package com.pausa.pausa_backend.service;

import com.pausa.pausa_backend.exception.AccesoDenegadoException;
import com.pausa.pausa_backend.model.Alojamiento;
import com.pausa.pausa_backend.repository.AlojamientoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AlojamientoPermisosTest {

    @Mock
    private AlojamientoRepository repo;

    @InjectMocks
    private AlojamientoService service;

    private Alojamiento deHost7() {
        return Alojamiento.builder().id(1L).titulo("T").ciudad("Lima")
                .precioPorNoche(BigDecimal.TEN).capacidadMaxima(2).propietarioId(7L).build();
    }

    @Test
    void otroHostNoPuedeDesactivar() {
        when(repo.findById(1L)).thenReturn(Optional.of(deHost7()));

        assertThrows(AccesoDenegadoException.class, () -> service.desactivar(1L, 8L, false));
    }

    @Test
    void alojamientoSinPropietarioSoloLoToCaAdmin() {
        Alojamiento a = deHost7();
        a.setPropietarioId(null);
        when(repo.findById(1L)).thenReturn(Optional.of(a));

        assertThrows(AccesoDenegadoException.class, () -> service.desactivar(1L, 7L, false));
    }

    @Test
    void elPropietarioPuedeDesactivar() {
        Alojamiento a = deHost7();
        when(repo.findById(1L)).thenReturn(Optional.of(a));

        service.desactivar(1L, 7L, false);

        assertFalse(a.getActivo());
    }

    @Test
    void adminPuedeDesactivarCualquiera() {
        Alojamiento a = deHost7();
        when(repo.findById(1L)).thenReturn(Optional.of(a));

        service.desactivar(1L, 99L, true);

        assertFalse(a.getActivo());
    }
}
