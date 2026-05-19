package com.project.learnapi.repository;


import com.project.learnapi.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import javax.swing.text.html.Option;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User,Long> {



    @Query("SELECT DISTINCT u FROM User u LEFT JOIN FETCH u.events")
    Page<User> findAllUsersEvents(Pageable pageable);

    @Query("SELECT DISTINCT u FROM User u")
    List<User> findAllUsers();

    List<User> findAllByEmailIn(List<String> emails);

    Optional<User> findUserByEmpID(Long empID);

    @Query("SELECT u FROM User u LEFT JOIN FETCH u.events WHERE u.id = :id")
    Optional<User> findByIdWithEvents(@Param("id") Long id);

    boolean existsByEmailAndIdNot(String email,Long id);


    List<User> findByNameContainingIgnoreCase(String name);

    List<User> findByEmailContainingIgnoreCase(String email);

    Optional<User> findByEmail(String email);

    @Query("SELECT u FROM User u WHERE u.age BETWEEN :start AND :end")
    List<User> findByAge(@Param("start") Integer start, @Param("end") Integer end);
    @Query("SELECT u FROM User u WHERE u.empID = :empID")

    Optional<User> findByEmpID(
           @Param("empID") Long empID);


}
