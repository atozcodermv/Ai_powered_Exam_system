package ExamPortal;

import ExamPortal.dto.RegisterUserRequestDto;
import ExamPortal.dto.RegistrationOtpResponseDto;
import ExamPortal.entities.CommonApiResponse;
import ExamPortal.entities.PendingRegistration;
import ExamPortal.entities.User;
import ExamPortal.repositories.ExamRepository;
import ExamPortal.repositories.ExamResultRepository;
import ExamPortal.repositories.GradeRepository;
import ExamPortal.repositories.PendingRegistrationRepository;
import ExamPortal.repositories.StudentAnswerRepository;
import ExamPortal.resource.UserResource;
import ExamPortal.services.AddressService;
import ExamPortal.services.EmailService;
import ExamPortal.services.GradeService;
import ExamPortal.services.UserService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserResourceTest {

	@Mock
	private UserService userService;

	@Mock
	private AddressService addressService;

	@Mock
	private PasswordEncoder passwordEncoder;

	@Mock
	private AuthenticationManager authenticationManager;

	@Mock
	private ExamPortal.utility.JwtUtils jwtUtils;

	@Mock
	private GradeService gradeService;

	@Mock
	private PendingRegistrationRepository pendingRegistrationRepository;

	@Mock
	private EmailService emailService;

	@Mock
	private ExamRepository examRepository;

	@Mock
	private ExamResultRepository examResultRepository;

	@Mock
	private StudentAnswerRepository studentAnswerRepository;

	@Mock
	private GradeRepository gradeRepository;

	@InjectMocks
	private UserResource userResource;

	@Test
	void registerAdmin_successfulRegistration() {
		RegisterUserRequestDto registerRequest = new RegisterUserRequestDto();
		registerRequest.setEmailId("admin@gmail.com");
		registerRequest.setPassword("AdminPass1!");
		registerRequest.setPhoneNo("9876543210");

		when(userService.getUserByEmailid(eq("admin@gmail.com"))).thenReturn(null);
		when(userService.getUserByPhoneNo(eq("9876543210"))).thenReturn(null);
		when(pendingRegistrationRepository.findByEmailIdIgnoreCase(eq("admin@gmail.com")))
				.thenReturn(Optional.empty());
		when(pendingRegistrationRepository.findByPhoneNo(eq("9876543210")))
				.thenReturn(Optional.empty());
		when(passwordEncoder.encode(eq("AdminPass1!"))).thenReturn("encoded-password");
		when(userService.addUser(any(User.class))).thenReturn(new User());

		ResponseEntity<CommonApiResponse> responseEntity = userResource.registerAdmin(registerRequest);

		assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
		assertNotNull(responseEntity.getBody());
		assertTrue(responseEntity.getBody().isSuccess());
	}

	@Test
	void registerAdmin_rejectsDuplicatePhoneNumber() {
		RegisterUserRequestDto registerRequest = new RegisterUserRequestDto();
		registerRequest.setEmailId("admin@gmail.com");
		registerRequest.setPassword("AdminPass1!");
		registerRequest.setPhoneNo("9876543210");

		when(userService.getUserByEmailid(eq("admin@gmail.com"))).thenReturn(null);
		when(pendingRegistrationRepository.findByEmailIdIgnoreCase(eq("admin@gmail.com")))
				.thenReturn(Optional.empty());
		when(userService.getUserByPhoneNo(eq("9876543210"))).thenReturn(new User());

		ResponseEntity<CommonApiResponse> responseEntity = userResource.registerAdmin(registerRequest);

		assertEquals(HttpStatus.BAD_REQUEST, responseEntity.getStatusCode());
		assertNotNull(responseEntity.getBody());
		assertFalse(responseEntity.getBody().isSuccess());
		assertEquals(
				"Contact Number is already registered. Please use a different mobile number.",
				responseEntity.getBody().getResponseMessage()
		);
		verify(userService, never()).addUser(any(User.class));
	}

	@Test
	void requestRegistrationOtp_rejectsUnsupportedEmailDomain() {
		RegisterUserRequestDto registerRequest = new RegisterUserRequestDto();
		registerRequest.setFirstName("Rahul");
		registerRequest.setLastName("Sharma");
		registerRequest.setEmailId("rahul@demo.org");
		registerRequest.setPassword("Student1!");
		registerRequest.setPhoneNo("9876543210");
		registerRequest.setRole("Student");
		registerRequest.setStreet("MG Road 12");
		registerRequest.setCity("Pune");
		registerRequest.setPincode("411001");
		registerRequest.setGradeId(1);
		registerRequest.setTeacherId(1);

		ResponseEntity<RegistrationOtpResponseDto> responseEntity =
				userResource.requestRegistrationOtp(registerRequest);

		assertEquals(HttpStatus.BAD_REQUEST, responseEntity.getStatusCode());
		assertNotNull(responseEntity.getBody());
		assertFalse(responseEntity.getBody().isSuccess());
		assertEquals(
				"Email Id must use one of these domains: @gmail.com, @outlook.com, @yahoo.com, @icloud.com, @proton.me, @zoho.com, or @yandex.com.",
				responseEntity.getBody().getResponseMessage()
		);
	}

	@Test
	void requestRegistrationOtp_rejectsDuplicatePhoneNumberAcrossUsers() {
		RegisterUserRequestDto registerRequest = new RegisterUserRequestDto();
		registerRequest.setFirstName("Rahul");
		registerRequest.setLastName("Sharma");
		registerRequest.setEmailId("rahul@gmail.com");
		registerRequest.setPassword("Student1!");
		registerRequest.setPhoneNo("9876543210");
		registerRequest.setRole("Teacher");
		registerRequest.setStreet("MG Road 12");
		registerRequest.setCity("Pune");
		registerRequest.setPincode("411001");

		when(pendingRegistrationRepository.findByEmailIdIgnoreCase(eq("rahul@gmail.com")))
				.thenReturn(Optional.empty());
		when(pendingRegistrationRepository.findByPhoneNo(eq("9876543210")))
				.thenReturn(Optional.of(new PendingRegistration()));
		when(userService.getUserByEmailid(eq("rahul@gmail.com"))).thenReturn(null);
		when(userService.getUserByPhoneNo(eq("9876543210"))).thenReturn(null);

		ResponseEntity<RegistrationOtpResponseDto> responseEntity =
				userResource.requestRegistrationOtp(registerRequest);

		assertEquals(HttpStatus.BAD_REQUEST, responseEntity.getStatusCode());
		assertNotNull(responseEntity.getBody());
		assertFalse(responseEntity.getBody().isSuccess());
		assertEquals(
				"Contact Number is already registered. Please use a different mobile number.",
				responseEntity.getBody().getResponseMessage()
		);
		verify(emailService, never()).sendEmail(any(), any(), any());
	}
}
