package ed.jkhapp.controller;

import ed.jkhapp.dto.BlogPostDto;
import ed.jkhapp.service.BlogService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/blog")
public class BlogController {

    private final BlogService blogService;

    public BlogController(BlogService blogService) {
        this.blogService = blogService;
    }

    @GetMapping
    public ResponseEntity<List<BlogPostDto>> getAllPosts() {
        return ResponseEntity.ok(blogService.getAllPosts());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BlogPostDto> createPost(@RequestBody BlogPostDto dto) {
        return ResponseEntity.ok(blogService.createPost(dto));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BlogPostDto> updatePost(@PathVariable Long id, @RequestBody BlogPostDto dto) {
        return ResponseEntity.ok(blogService.updatePost(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deletePost(@PathVariable Long id) {
        blogService.deletePost(id);
        return ResponseEntity.ok("Post deleted successfully");
    }
}