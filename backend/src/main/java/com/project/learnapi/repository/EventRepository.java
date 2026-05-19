package com.project.learnapi.repository;

import com.project.learnapi.model.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {

    @Query("SELECT e FROM Event e JOIN e.users u WHERE u.empID = :empID")
    List<Event> findEventsByEmpID(@Param("empID") Long empID);

    List<Event> findEventByEventNameContainingIgnoreCase(String event);

    List<Event> findEventByEventDate(LocalDate eventDate);

    @Query("SELECT e FROM Event e WHERE " +
            "MONTH(e.eventDate) > :startMonth OR (MONTH(e.eventDate) = :startMonth AND DAY(e.eventDate) >= :startDay ) " + "AND" +
            " MONTH(e.eventDate) < :endMonth OR (MONTH(e.eventDate) =:endMonth AND DAY(e.eventDate) >= :endDay)"
    )
    List<Event> findEventsBetweenMonths(
            @Param("startMonth") int startMonth,
            @Param("startDay") int startDay,
            @Param("endMonth") int endMonth,
            @Param("endDay") int endDay
    );

    @Query("SELECT e FROM Event e WHERE MONTH(e.eventDate) = :month AND DAY(e.eventDate) = :day")
    List<Event> findByMonthAndDay(@Param("month") int month, @Param("day") int day);

    @Query("SELECT e FROM Event e JOIN FETCH e.users")
    List<Event> findAllWithUsers();

    @Query("SELECT e FROM Event e WHERE e.publicId = :publicId AND e.users.id = :userId")
    Optional<Event> findEvent(@Param("publicId") String publicId,
                              @Param("userId") Long userId);
}