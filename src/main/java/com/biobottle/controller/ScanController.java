package com.biobottle.controller;

import com.biobottle.dto.ScanRequest;
import com.biobottle.entity.Scan;
import com.biobottle.service.ScanService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/scan")
public class ScanController {

    private final ScanService scanService;

    @Autowired
    public ScanController(ScanService scanService) {
        this.scanService = scanService;
    }

    @PostMapping
    public ResponseEntity<Scan> scanBottle(Principal principal, @Valid @RequestBody ScanRequest request) {
        Scan scan = scanService.registerScan(principal.getName(), request.getQrCode());
        return ResponseEntity.ok(scan);
    }

    @GetMapping("/user")
    public ResponseEntity<List<Scan>> getUserScans(Principal principal) {
        return ResponseEntity.ok(scanService.getUserScans(principal.getName()));
    }
}
