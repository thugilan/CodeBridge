package com.codebridge.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.codebridge.service.ExecutionService;
import java.util.Map;

@RestController
@RequestMapping("/api/execute")
public class ExecuteController {

    @Autowired
    private ExecutionService executionService;

    @GetMapping("/ping")
    public ResponseEntity<String> ping() {
        return ResponseEntity.ok("pong");
    }

    @PostMapping("/java")
    public ResponseEntity<?> executeJava(@RequestBody Map<String, String> request) {
        if (!isValid(request))
            return ResponseEntity.badRequest().body("Code exceeds 50KB or is empty");
        return ResponseEntity.ok(executionService.executeJava(request.get("code")));
    }

    @PostMapping("/python")
    public ResponseEntity<?> executePython(@RequestBody Map<String, String> request) {
        if (!isValid(request))
            return ResponseEntity.badRequest().body("Code exceeds 50KB or is empty");
        return ResponseEntity.ok(executionService.executePython(request.get("code")));
    }

    @PostMapping("/jython")
    public ResponseEntity<?> executeJython(@RequestBody Map<String, String> request) {
        if (!isValid(request))
            return ResponseEntity.badRequest().body("Code exceeds 50KB or is empty");
        return ResponseEntity.ok(executionService.executeJython(request.get("code")));
    }

    private boolean isValid(Map<String, String> request) {
        String code = request.get("code");
        return code != null && !code.trim().isEmpty() && code.getBytes().length <= 50000;
    }
}
