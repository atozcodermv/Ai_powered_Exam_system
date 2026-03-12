package ExamPortal.repositories;

import ExamPortal.entities.User;
import ExamPortal.entities.Grade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserRepository extends JpaRepository<User, Integer> {

	User findByEmailId(String email);

	User findByEmailIdIgnoreCase(String email);

	User findByEmailIdAndStatus(String email, String status);

	User findByPhoneNo(String phoneNo);

	User findByRoleAndStatusIn(String role, List<String> status);

	List<User> findByRole(String role);
	
	User findByEmailIdAndRoleAndStatus(String emailId, String role, String status);
	
	List<User> findByRoleAndStatus(String role, String status);
	
	List<User> findByRoleAndTeacherAndStatus(String role, User teacher, String status);

	List<User> findByRoleAndTeacher(String role, User teacher);

	List<User> findByRoleAndGradeAndStatus(String role, Grade grade, String status);

	List<User> findByRoleAndGradeIsNullAndTeacherIsNotNullAndStatus(String role, String status);

}
