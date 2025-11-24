package ed.jkhapp.service;

import ed.jkhapp.dto.BlogPostDto;
import ed.jkhapp.exception.ResourceNotFoundException;
import ed.jkhapp.model.BlogPost;
import ed.jkhapp.repository.BlogPostRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ed.jkhapp.repository.SubscriberRepository;
import ed.jkhapp.model.Subscriber;
import java.util.List;

@Service
public class BlogService {

    private final BlogPostRepository blogPostRepository;
    private final SubscriberRepository subscriberRepository;
    private final EmailService emailService;

    public BlogService(BlogPostRepository blogPostRepository, SubscriberRepository subscriberRepository, EmailService emailService) {
        this.blogPostRepository = blogPostRepository;
        this.subscriberRepository = subscriberRepository;
        this.emailService = emailService;
    }

    public List<BlogPostDto> getAllPosts() {
        return blogPostRepository.findAllByOrderByCreatedAtDesc().stream().map(this::mapToDto).toList();
    }

    @Transactional
    public BlogPostDto createPost(BlogPostDto dto) {
        BlogPost post = new BlogPost();
        post.setTitle(dto.title());
        post.setExcerpt(dto.excerpt());
        post.setFullText(dto.fullText());
        post.setCategory(dto.category());
        post.setImageUrl(dto.imageUrl());
        BlogPost saved = blogPostRepository.save(post);
        notifySubscribersAboutNewPost(saved);
        return mapToDto(saved);
    }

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

    @Transactional
    public void deletePost(Long id) {
        if (!blogPostRepository.existsById(id)) {
            throw new ResourceNotFoundException("Post not found");
        }
        blogPostRepository.deleteById(id);
    }

    private void notifySubscribersAboutNewPost(BlogPost post) {
        List<Subscriber> subscribers = subscriberRepository.findAll();
        if (subscribers.isEmpty()) {
            return;
        }

        String subject = "Новая новость в HomeHub: " + post.getTitle();
        String text = "Здравствуйте!\n\n"
                + "На нашем портале опубликована новая новость:\n\n"
                + "ЗАГОЛОВОК: " + post.getTitle() + "\n"
                + "КРАТКОЕ ОПИСАНИЕ: " + post.getExcerpt() + "\n\n"
                + "Чтобы прочитать новость полностью, перейдите по ссылке:\n"
                + "http://localhost:3000/blog"
                + "\n\n"
                + "С уважением,\n"
                + "Команда HomeHub";

        for (Subscriber subscriber : subscribers) {
            emailService.sendSimpleMessage(subscriber.getEmail(), subject, text);
        }
    }

    private BlogPostDto mapToDto(BlogPost post) {
        return new BlogPostDto(post.getId(), post.getTitle(), post.getExcerpt(), post.getFullText(), post.getCategory(), post.getImageUrl(), post.getCreatedAt());
    }
}