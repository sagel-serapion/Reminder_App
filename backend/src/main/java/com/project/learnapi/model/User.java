package com.project.learnapi.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name="App_user")
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder // performance optimization
@ToString(exclude = "events")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long  id;

    @Column(name = "user_identifier",unique = true, nullable = false)
    private Long empID;

    @Column(name = "user_name", nullable = false)
    private String name;

    @Column(name = "user_age", nullable = false)
    private Integer age;

    @Column(name = "user_email", unique = true,nullable = false)
    private String email ;

    @Column(nullable = false)
    private String password;

    @Column(name="designation",nullable = false)
    private String designation;


    @Column(name="user_role")
    private String role;

    @OneToMany(mappedBy = "users",cascade = CascadeType.ALL,orphanRemoval = true, fetch = FetchType.LAZY )
    @Builder.Default
    private List<Event> events = new ArrayList<>();

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof User user)) return false;
        //  pattern matching — works with proxies
        // because proxy IS-A User via inheritance
        return id != null && id.equals(user.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
        //  constant value — never changes
        // same for real object and proxy
    }

}
