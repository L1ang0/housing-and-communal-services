package ed.jkhapp.service;

import ed.jkhapp.dto.BlogPostDto;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.BlogPost;
import ed.jkhapp.repository.BlogPostRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class BlogService {

    private final BlogPostRepository blogPostRepository;

    public BlogService(BlogPostRepository blogPostRepository) {
        this.blogPostRepository = blogPostRepository;
    }

    // Получить все посты
    public List<BlogPostDto> getAllPosts() {
        return blogPostRepository.findAllByOrderByCreatedAtDesc().stream().map(this::mapToDto).toList();
    }

    // Создать пост
    @Transactional
    public BlogPostDto createPost(BlogPostDto dto) {
        BlogPost post = new BlogPost();
        post.setTitle(dto.title());
        post.setExcerpt(dto.excerpt());
        post.setFullText(dto.fullText());
        post.setCategory(dto.category());
        post.setImageUrl(dto.imageUrl());
        BlogPost saved = blogPostRepository.save(post);
        return mapToDto(saved);
    }

    // Обновить пост
    @Transactional
    public BlogPostDto updatePost(Long id, BlogPostDto dto) {
        BlogPost post = blogPostRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
        post.setTitle(dto.title());
        post.setExcerpt(dto.excerpt());
        post.setFullText(dto.fullText());
        post.setCategory(dto.category());
        post.setImageUrl(dto.imageUrl());
        BlogPost saved = blogPostRepository.save(post);
        return mapToDto(saved);
    }

    // Удалить пост
    @Transactional
    public void deletePost(Long id) {
        if (!blogPostRepository.existsById(id)) {
            throw new ResourceNotFoundException("Post not found");
        }
        blogPostRepository.deleteById(id);
    }

    private BlogPostDto mapToDto(BlogPost post) {
        return new BlogPostDto(post.getId(), post.getTitle(), post.getExcerpt(), post.getFullText(), post.getCategory(), post.getImageUrl(), post.getCreatedAt());
    }
}