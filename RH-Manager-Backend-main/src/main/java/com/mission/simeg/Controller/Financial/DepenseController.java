package com.mission.simeg.Controller.Financial;

import com.mission.simeg.Entites.Depense;
import com.mission.simeg.Entites.Enum.DepenseStatus;
import com.mission.simeg.Services.Financial.DepenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/depenses")
@RequiredArgsConstructor
@CrossOrigin("*")
public class DepenseController {

    private final DepenseService depenseService;

    @PostMapping("/{employeeId}")
    public ResponseEntity<Depense> createDepense(@RequestBody Depense depense, @PathVariable Long employeeId) {
        return new ResponseEntity<>(depenseService.createDepense(depense, employeeId), HttpStatus.CREATED);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Depense> updateStatus(@PathVariable Long id, @RequestParam DepenseStatus status,
            @RequestParam(required = false) String comment) {
        return new ResponseEntity<>(depenseService.updateStatus(id, status, comment), HttpStatus.OK);
    }

    @GetMapping
    public ResponseEntity<List<Depense>> getAllDepenses() {
        return new ResponseEntity<>(depenseService.getAllDepenses(), HttpStatus.OK);
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<Depense>> getDepensesByEmployee(@PathVariable Long employeeId) {
        return new ResponseEntity<>(depenseService.getDepensesByEmployee(employeeId), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDepense(@PathVariable Long id) {
        depenseService.deleteDepense(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}
