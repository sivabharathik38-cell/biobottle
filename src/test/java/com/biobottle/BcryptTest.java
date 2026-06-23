package com.biobottle;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class BcryptTest {

    @Test
    public void testPasswordHashes() {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        String adminHash = "$2a$10$8.UnVuG9HHgffUDAlk8GP.3nS3Lp0/QWp0s/WimYh4lZ8QzIeE/6q";
        String userHash = "$2a$10$H85U1lT6H37bJmH35qMhE.VvD5z4t8mIobqDfeU6fA1Vj5r5t7gZ2";
        
        System.out.println("==================================================");
        System.out.println("Admin matches 'admin123': " + encoder.matches("admin123", adminHash));
        System.out.println("User matches 'user123': " + encoder.matches("user123", userHash));
        System.out.println("New hash for 'admin123': " + encoder.encode("admin123"));
        System.out.println("New hash for 'user123': " + encoder.encode("user123"));
        System.out.println("==================================================");
    }
}
