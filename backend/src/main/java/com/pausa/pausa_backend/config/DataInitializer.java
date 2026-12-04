package com.pausa.pausa_backend.config;

import com.pausa.pausa_backend.model.Rol;
import com.pausa.pausa_backend.model.Usuario;
import com.pausa.pausa_backend.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final String adminPassword;
    private final String hostPassword;
    private final String userPassword;

    public DataInitializer(UsuarioRepository usuarios, PasswordEncoder encoder,
                           @Value("${app.seed.admin-password:}") String adminPassword,
                           @Value("${app.seed.host-password:}") String hostPassword,
                           @Value("${app.seed.user-password:}") String userPassword) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.adminPassword = adminPassword;
        this.hostPassword = hostPassword;
        this.userPassword = userPassword;
    }

    @Override
    public void run(ApplicationArguments args) {
        sembrar("admin@pausa.pe", "Administrador Pausa", adminPassword, Rol.ADMIN);
        sembrar("host@pausa.pe", "Anfitrión Demo", hostPassword, Rol.HOST);
        sembrar("user@pausa.pe", "Usuario Demo", userPassword, Rol.USER);
    }

    private void sembrar(String email, String nombre, String password, Rol rol) {
        if (password == null || password.length() < 8) {
            log.warn("Cuenta {} no creada: falta la contraseña de semilla (mínimo 8 caracteres)", email);
            return;
        }
        if (usuarios.existsByEmailIgnoreCase(email)) {
            return; // ya existe: no se duplica ni se sobrescribe
        }
        usuarios.save(Usuario.builder()
                .nombre(nombre)
                .email(email)
                .passwordHash(encoder.encode(password))
                .rol(rol)
                .build());
        log.info("Cuenta de demostración creada: {} ({})", email, rol);
    }
}
