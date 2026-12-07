package dev.tracker;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {
    private final Applications applications;
    public ApplicationController(Applications applications) {
        this.applications = applications;
    }
    @GetMapping
    public List<Application> list() {
        return applications.findAll(Sort.by("appliedOn", "id").descending());
    }
    @GetMapping("/{id}")
    public Application get(@PathVariable long id) {
        return applications.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public Application create(@Valid @RequestBody Application input) {
        return applications.save(input);
    }
    @PutMapping("/{id}") @Transactional
    public Application update(@PathVariable long id, @Valid @RequestBody Application input) {
        Application row = get(id);
        row.company = input.company;
        row.role = input.role;
        row.appliedOn = input.appliedOn;
        row.stage = input.stage;
        row.notes = input.notes;
        return row;
    }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional
    public void delete(@PathVariable long id) {
        applications.delete(get(id));
    }
}
