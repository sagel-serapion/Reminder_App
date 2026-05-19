package com.project.learnapi.model;


import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.util.UUID;


@Entity
@Table(name="app_events")
@Getter@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
@Builder
public class Event {

    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long eventId;

    @Column(nullable = false)
    private String eventName;

    @Column(nullable = false)
    private LocalDate eventDate;

    @Column(unique=true,nullable=false)
    private String publicId;

    @PrePersist
    public void generatePublicId(){

        this.publicId = "evt_" + UUID.randomUUID().toString().substring(0,8);
    }

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name="user_id",nullable = false)
    private User users;

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Event event)) return false;
        return eventId != null && eventId.equals(event.eventId);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
