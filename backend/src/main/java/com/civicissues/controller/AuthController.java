package com.civicissues.controller;

import com.civicissues.dto.ApiResponse;
import com.civicissues.dto.JwtResponse;
import com.civicissues.dto.LoginRequest;
import com.civicissues.dto.OtpRequest;
import com.civicissues.dto.RegisterRequest;
import com.civicissues.entity.User;
import com.civicissues.repository.UserRepository;
import com.civicissues.service.JwtService;
import com.civicissues.service.OtpService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final OtpService otpService;

    public AuthController(UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          AuthenticationManager authenticationManager,
                          JwtService jwtService,
                          OtpService otpService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.otpService = otpService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse> register(@RequestBody RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().body(new ApiResponse("Email already registered", false));
        }
        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole().equalsIgnoreCase("ADMIN") ? "ADMIN" : "USER");
        userRepository.save(user);
        return ResponseEntity.ok(new ApiResponse("Registration successful", true));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );
            User user = userRepository.findByEmail(request.getEmail()).orElseThrow();
            String token = jwtService.generateToken(user.getEmail(), user.getRole());
            return ResponseEntity.ok(new JwtResponse(token, user.getEmail(), user.getRole()));
        } catch (BadCredentialsException ex) {
            return ResponseEntity.badRequest().body(new ApiResponse("Invalid login credentials", false));
        }
    }

    @PostMapping("/request-otp")
    public ResponseEntity<ApiResponse> requestOtp(@RequestBody OtpRequest request) {
        if (!userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().body(new ApiResponse("Email not registered", false));
        }
        String otp = otpService.generateOtp(request.getEmail());
        // In a real application, send OTP via SMS or email. Here we simulate it.
        return ResponseEntity.ok(new ApiResponse("OTP generated: " + otp, true));
    }

    @PostMapping("/login-otp")
    public ResponseEntity<?> loginWithOtp(@RequestBody OtpRequest request) {
        if (!otpService.verifyOtp(request.getEmail(), request.getOtp())) {
            return ResponseEntity.badRequest().body(new ApiResponse("Invalid OTP", false));
        }
        User user = userRepository.findByEmail(request.getEmail()).orElseThrow();
        String token = jwtService.generateToken(user.getEmail(), user.getRole());
        return ResponseEntity.ok(new JwtResponse(token, user.getEmail(), user.getRole()));
    }
}
