package com.biobottle.controller;

import com.biobottle.entity.Bottle;
import com.biobottle.service.BottleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/bottles")
public class BottleController {

    private final BottleService bottleService;

    @Autowired
    public BottleController(BottleService bottleService) {
        this.bottleService = bottleService;
    }

    @GetMapping
    public ResponseEntity<List<Bottle>> getAllBottles() {
        return ResponseEntity.ok(bottleService.getAllBottles());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Bottle> getBottleById(@PathVariable Long id) {
        return ResponseEntity.ok(bottleService.getBottleById(id));
    }
}
