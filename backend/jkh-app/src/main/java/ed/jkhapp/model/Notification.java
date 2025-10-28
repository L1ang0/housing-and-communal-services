package ed.jkhapp.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
public class Notification {
   @Id
   @GeneratedValue(strategy = GenerationType.IDENTITY)
   @Column(name = "notification_id")
   private Long id;

   @ManyToOne(fetch = FetchType.EAGER)
   @JoinColumn(name = "user_id")
   private User user;

   @Column(length = 255)
   private String title;

   @Lob
   private String message;

   @Column(name = "is_read")
   private boolean read = false;

   @Column(name = "created_at", updatable = false)
   private LocalDateTime createdAt = LocalDateTime.now();

   @Column(length = 255)
   private String link; // Поле для хранения URL

   public Notification() {
   }

   public Long getId() { return id; }
   public void setId(Long id) { this.id = id; }
   public User getUser() { return user; }
   public void setUser(User user) { this.user = user; }
   public String getTitle() { return title; }
   public void setTitle(String title) { this.title = title; }
   public String getMessage() { return message; }
   public void setMessage(String message) { this.message = message; }
   public boolean isRead() { return read; }
   public void setRead(boolean read) { this.read = read; }
   public LocalDateTime getCreatedAt() { return createdAt; }
   public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
   public String getLink() {
      return link;
   }

   public void setLink(String link) {
      this.link = link;
   }
}